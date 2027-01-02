// Every lesson: the trick, a LeetCode problem, Python code, a step generator, a quiz and practice links.
// In `code`, text after ¤ is a tag; a step names a tag to say which lines are running (one tag can mark several lines).
// Each step is add(tag, note, stage, memory, options). Text fields use `code` and **bold**.

const md = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/`([^`]+)`/g, (_, c) => `<code${c.length < 19 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*([^*]+)\*\*/g, (_, b) => `<b${/^\S+ .{1,9}$/.test(b) ? ' class="nb"' : ''}>${b}</b>`);
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const num = x => String(x).replace('-', '−');
const s1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const plus = x => x > 0 ? '+' + x : num(x);

// ---------- trees ----------
// A tree is a list of nodes { v, l, r, p, d, x }: value, children and parent (indexes, −1 for none), depth, and column.
// bin() reads LeetCode's level order. Columns follow the left, root, right order, so nodes never overlap.
function bin(arr) {
  const T = [{ v: arr[0], l: -1, r: -1, p: -1, d: 0 }], q = [0];
  for (let i = 1; q.length && i < arr.length;) { const p = q.shift(); for (const side of ['l', 'r']) { const v = arr[i++]; if (v === null || v === undefined) continue; T.push({ v, l: -1, r: -1, p, d: T[p].d + 1 }); T[p][side] = T.length - 1; q.push(T.length - 1); } }
  inorder(T).forEach((i, x) => T[i].x = x); T.w = T.length; return T;
}
const inorder = (T, i = 0) => i < 0 ? [] : [...inorder(T, T[i].l), i, ...inorder(T, T[i].r)];
const postorder = (T, i = 0) => i < 0 ? [] : [...postorder(T, T[i].l), ...postorder(T, T[i].r), i];
// Any number of children: parent[i] is the parent of node i, and node 0 of the list doesn't have to be the root.
function nary(parent) {
  const T = parent.map((p, v) => ({ v, p, l: -1, r: -1 })), kids = i => range(0, parent.length - 1).filter(j => parent[j] === i); let col = 0;
  (function put(i, d) { T[i].d = d; const k = kids(i); k.forEach(j => put(j, d + 1)); T[i].x = k.length ? k.reduce((s, j) => s + T[j].x, 0) / k.length : 1.5 * col++; })(parent.indexOf(-1), 0);
  T.w = 1.5 * col - .5; return T;
}
// cls(i): color of a node, '' for plain and 'none' for hidden. sub(i): a short label below it. text(i): what to write instead of the value.
// more: extra lines [from, to, class] that bend around. next: arrows to the right [from, to]. cut: nodes whose line to the parent is missing.
function tree(T, { cls = () => '', sub, text = i => num(T[i].v), more = [], next = [], cut = () => false, line = () => '', rows } = {}) {
  const H = sub ? 70 : 58, h = ((rows || Math.max(...T.map(t => t.d)) + 1) - 1) * H + (sub ? 62 : 42), seen = i => i >= 0 && cls(i) !== 'none', X = i => T[i].x + .5, Y = i => T[i].d * H + 20, left = i => `${X(i) / T.w * 100}%`;
  return `<div class="tree" style="--w:${T.w};height:${h}px"><svg viewBox="0 0 ${T.w} ${h}" preserveAspectRatio="none" aria-hidden="true">${T.map((t, i) => seen(i) && seen(t.p) && !cut(i) ? `<path class="${line(i)}" d="M${X(t.p)} ${Y(t.p)}L${X(i)} ${Y(i)}"/>` : '').join('')}${more.map(([a, b, c, bend = 1]) => `<path class="${c}" d="M${X(a)} ${Y(a)}Q${(X(a) + X(b)) / 2 + bend} ${(Y(a) + Y(b)) / 2 + 12} ${X(b)} ${Y(b)}"/>`).join('')}</svg>${next.map(([a, b, c = '']) => `<i class="to ${c}" style="left:calc(${left(a)} + 19px);width:calc(${(X(b) - X(a)) / T.w * 100}% - 38px);top:${Y(a) - 6}px"></i>`).join('')}${T.map((t, i) => seen(i) ? `<div class="cell ${cls(i)}" style="left:${left(i)};top:${Y(i)}px">${text(i)}</div>${sub && sub(i) !== '' && sub(i) !== undefined ? `<small style="left:${left(i)};top:${Y(i) + 21}px">${sub(i)}</small>` : ''}` : '').join('')}</div>`;
}
const under = (T, i) => i < 0 ? [] : [i, ...under(T, T[i].l), ...under(T, T[i].r)];
const above = (T, i) => i < 0 ? [] : [...above(T, T[i].p), i];

// ---------- rows and panels ----------
// bars: [from, to, class, text] line up under the cells; room reserves space for them.
function row(arr, { label = '', cls = () => '', names, bars, room = 0, max = 60 } = {}) {
  const cols = `style="grid-template-columns:repeat(${arr.length},minmax(0,${max}px))`;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="row" ${cols}">${arr.map((v, i) => `<div class="cell ${cls(i)}">${v}</div>`).join('')}${names ? names.map(x => `<small>${x}</small>`).join('') : ''}</div>${room
    ? `<div class="row bars" ${cols};min-height:${room * 27}px">${(bars || []).map(([a, b, c, t]) => `<i class="${c}" style="grid-column:${a + 1}/${b + 2}">${t}</i>`).join('')}</div>` : ''}</div>`;
}
const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>`;
// A third entry gives a chip a color class.
const chips = (list, none = 'Nothing yet') => `<div class="chips">${list.map(([k, v, c = '']) => `<span class="chip ${c}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>`).join('')}${list.length ? '' : `<em>${none}</em>`}</div>`;
const panel = (icon, title, html) => `<p>${icon} ${title}</p>${html}`;

const LESSONS = [
// ------------------------------------------------------------------ send it up, send it down
{
  id: 'return-two-answers', emoji: '⚖️', name: 'Return two answers', group: 'Send it up, send it down',
  signal: 'A choice here limits the choice below', lc: [337, 'House Robber III', 'house-robber-iii', 'Medium'],
  idea: ['When a node asks its child “What’s the best you can do?”, one number isn’t always enough. If you take this node, you can’t take the child. So the best value **with** the child is useless to you.',
    'The fix is simple: let every call return **both**. What’s the best if this node is taken? And what’s the best if it isn’t? Then the parent can pick whichever fits.',
    'That’s dynamic programming on a tree. Whenever a parent’s choice depends on what a child did, return one answer **for each thing the child may have done**.'],
  up: 'Two numbers: the best with this node, and the best without it.', down: 'Nothing.', why: 'The parent only needs to know if the child was taken. Everything deeper is already settled.', cost: 'O(n) time, and O(height) space for the calls.',
  problem: 'Take nodes with the largest possible sum, but never a node together with its parent. Here: `[3, 4, 5, 1, 3, null, 1]`.',
  trap: 'If you skip a node, you may still **skip its children too**. So use the larger of the child’s two answers, not always the one with the child.',
  code: `def rob(root):
    def take_or_skip(node):
        if not node:
            return 0, 0
        left_take, left_skip = take_or_skip(node.left)
        right_take, right_skip = take_or_skip(node.right)
        take = node.val + left_skip + right_skip¤take
        skip = (max(left_take, left_skip)¤skip
                + max(right_take, right_skip))¤skip
        return take, skip¤skip
    return max(take_or_skip(root))¤done`, jump: 'Next node ⏭',
  run(add) {
    const T = bin([3, 4, 5, 1, 3, null, 1]), R = {};
    const view = (n, o = {}) => tree(T, { cls: i => i === n ? 'now' : R[i] ? 'a' : '', sub: i => R[i] ? R[i].join(' / ') : '', ...o });
    const m = (n, t = '?', s = '?') => panel('⚖️', n < 0 ? 'Two answers per node' : `The two answers of the ${T[n].v}`, chips([['take', t], ['skip', s]]));
    add('take', 'We go from the bottom to the top. Under each finished node, you’ll see **take / skip**.', view(-1), m(-1));
    for (const i of postorder(T)) {
      const k = [T[i].l, T[i].r].filter(c => c >= 0), t = T[i].v + k.reduce((s, c) => s + R[c][1], 0), s = k.reduce((a, c) => a + Math.max(...R[c]), 0);
      add('take', k.length ? `**Take** the ${T[i].v}: then the children must be skipped. ${T[i].v} + ${k.map(c => R[c][1]).join(' + ')} = **${t}**.` : `The ${T[i].v} is a leaf. Take it for **${t}**, or skip it for **0**.`, view(i), m(i, t, k.length ? '?' : 0), { g: 1 });
      R[i] = [t, s]; if (k.length) add('skip', `**Skip** the ${T[i].v}: each child gives its better answer. ${k.map(c => `max(${R[c].join(', ')})`).join(' + ')} = **${s}**.`, view(i), m(i, t, s));
    }
    const best = Math.max(...R[0]); add('done', `At the root: max(${R[0].join(', ')}) = **${best}**. We take the 4 and the 5. 🎉`, view(-1, { cls: i => [1, 2].includes(i) ? 'hit' : 'dim' }), m(0, ...R[0]), { win: 1 });
    return best;
  }, expect: 9,
  quiz: [['A node is skipped, and its child returned (6, 9). What does the child add?', ['6, because now the child must be taken', '9, the larger of the two', '15, both of them together'], 1, 'Skipping the parent makes both choices legal, so take the better one.'],
    ['Now even grandchildren of a taken node are forbidden. How many answers per call?', ['Still two', 'One', 'Three'], 2, 'The parent has to know how far away the nearest taken node is: here, one below, or two or more.']],
  practice: [[543, 'Diameter of Binary Tree', 'diameter-of-binary-tree', 'Easy'], [687, 'Longest Univalue Path', 'longest-univalue-path', 'Medium'], [124, 'Binary Tree Maximum Path Sum', 'binary-tree-maximum-path-sum', 'Hard']],
},
{
  id: 'count-the-crossings', emoji: '🪙', name: 'Count what crosses each edge', group: 'Send it up, send it down',
  signal: 'Move things around with the fewest steps', lc: [979, 'Distribute Coins in Binary Tree', 'distribute-coins-in-binary-tree', 'Medium'],
  idea: ['Which coin goes to which node? There are countless ways, and trying them is hopeless. So don’t follow the coins. **Stand at an edge** and count what must cross it.',
    'Below that edge is a whole subtree. If it has 5 coins but only 3 nodes, then 2 coins have to leave, and there’s only one way out. If it’s 2 short, then 2 have to come in. Either way: **2 moves**.',
    'So every node reports its extra: coins minus nodes, for its whole subtree. Add up the absolute values, and you have the answer without moving a single coin.'],
  up: 'Coins minus nodes in this subtree. Negative means it needs some.', down: 'Nothing.', why: 'A subtree has just one edge to the rest of the tree, so everything must pass there.', cost: 'O(n) time, and O(height) space for the calls.',
  problem: 'A tree with `n` nodes holds `n` coins. One move takes one coin to a neighbor. How many moves until everyone has exactly one? Here: `[0, 3, 0, 0, 2]`.',
  trap: 'Return the **signed** number, but add the **absolute** one. A surplus on one side can pay for a shortage on the other.',
  code: `def distributeCoins(root):
    moves = 0¤init
    def extra_coins(node):
        nonlocal moves
        if not node:
            return 0
        extra = node.val - 1  # one coin stays here¤count
        extra += extra_coins(node.left)¤count
        extra += extra_coins(node.right)¤count
        moves += abs(extra)¤cross
        return extra¤cross
    extra_coins(root)
    return moves¤done`, jump: 'Next node ⏭',
  run(add) {
    const T = bin([0, 3, 0, 0, 2]), E = {}; let moves = 0;
    const view = (n, hot = -1) => tree(T, { cls: i => i === n ? 'now' : i in E ? E[i] < 0 ? 'b' : 'a' : '', sub: i => i in E ? plus(E[i]) : '', line: i => i === hot ? 'hot' : '' });
    const m = () => panel('🪙', 'Moves so far', chips([['moves', moves]]));
    add('init', 'The numbers are coins. Five nodes, five coins, badly shared.', view(-1), m());
    for (const i of postorder(T)) {
      const k = [T[i].l, T[i].r].filter(c => c >= 0), e = T[i].v - 1 + k.reduce((s, c) => s + E[c], 0);
      const pre = view(i); E[i] = e; const sum = `${T[i].v} − 1${k.map(c => E[c] < 0 ? ` − ${-E[c]}` : ` + ${E[c]}`).join('')} = **${plus(e)}**`;
      add('count', k.length ? `Its own coins, minus one to keep, plus what the children report: ${sum}.` : `A leaf with ${s1(T[i].v, 'coin')}. It keeps one: ${sum}.`, pre, m(), { g: 1 });
      moves += Math.abs(e); add('cross', i ? e < 0 ? `This subtree **needs ${s1(-e, 'coin')}**. ${e < -1 ? 'They' : 'It'} must come in through the red edge: +${-e}.` : `This subtree has **${s1(e, 'coin')} too many**. ${e > 1 ? 'They' : 'It'} must leave through the red edge: +${e}.` : 'The whole tree has 0 extra. Of course: there are as many coins as nodes.', view(i, i), m());
    }
    add('done', `Add up all the crossings: **${moves}** moves. 🎉`, view(-1) + facts({ Moves: moves }), m(), { win: 1 });
    return moves;
  }, expect: 5,
  quiz: [['A subtree has 4 nodes and 1 coin. What does it report?', ['−3', '3', '1'], 0, 'It’s three coins short. The parent needs the sign to know the direction.'],
    ['The left child reports +2, the right one −2, and the node itself has one coin. How many moves cross these two edges?', ['0, because they cancel out', '2, because they’re the same coins', '4, two on each edge'], 2, 'The same two coins go up the left edge and down the right one. Each step costs a move.']],
  practice: [[2477, 'Minimum Fuel Cost to Report to the Capital', 'minimum-fuel-cost-to-report-to-the-capital', 'Medium'], [1339, 'Maximum Product of Splitted Binary Tree', 'maximum-product-of-splitted-binary-tree', 'Medium'], [508, 'Most Frequent Subtree Sum', 'most-frequent-subtree-sum', 'Medium']],
},
{
  id: 'leaves-first', emoji: '📷', name: 'Let the leaves decide', group: 'Send it up, send it down',
  signal: 'Cover the whole tree with as few as possible', lc: [968, 'Binary Tree Cameras', 'binary-tree-cameras', 'Hard'],
  idea: ['A camera sees its own node, its parent and its children. Where should it go? Look at a **leaf**. Somebody has to watch it: either a camera on the leaf, or one on its parent. The parent’s view is at least as good, so **never put it on the leaf**.',
    'That settles everything from the bottom up. Every node reports one of three states: **dark** (nobody sees me), **lit**, or **camera**.',
    'If a child is dark, you have no choice: put a camera here. If a child has a camera, you’re lit. Otherwise you stay dark and hope for your parent. Waiting is the greedy part, because higher up a camera sees more.'],
  up: 'Dark, lit, or camera.', down: 'Nothing.', why: 'Moving a camera from a leaf to its parent never loses anything.', cost: 'O(n) time, and O(height) space for the calls.',
  problem: 'Each camera sees its node, the parent and the children. How many cameras do you need to see every node? The values don’t matter, so we use letters.',
  trap: 'The root has no parent to save it. If it’s still dark at the end, it needs **its own camera**. And a missing child counts as lit, or every leaf would get one.',
  code: `DARK, LIT, CAMERA = 0, 1, 2

def minCameraCover(root):
    cameras = 0¤init
    def state(node):
        nonlocal cameras
        if not node:
            return LIT
        kids = state(node.left), state(node.right)
        if DARK in kids:
            cameras += 1¤camera
            return CAMERA¤camera
        if CAMERA in kids:¤lit
            return LIT¤lit
        return DARK¤dark
    if state(root) == DARK:¤root
        cameras += 1¤root
    return cameras¤done`, jump: 'Next node ⏭',
  run(add) {
    const T = bin(['A', 'B', 'C', 'D', null, null, 'E', 'F', 'G', 'H']), S = {}; let cams = 0;
    const view = n => tree(T, { cls: i => S[i] === 'camera' ? 'hit' : S[i] === 'lit' ? 'now' : S[i] === 'dark' ? 'shade' : i === n ? 'ring' : '', sub: i => S[i] || '', text: i => S[i] === 'camera' ? '📷' : T[i].v });
    const m = () => panel('📷', 'Cameras so far', chips([['cameras', cams]]));
    add('init', 'Start at the leaves and work up.', view(-1), m());
    for (const i of postorder(T)) {
      const k = [T[i].l, T[i].r].filter(c => c >= 0), dark = k.filter(c => S[c] === 'dark'), n = T[i].v;
      if (dark.length) { S[i] = 'camera'; cams++; add('camera', `${dark.map(c => T[c].v).join(' and ')} ${dark.length > 1 ? 'are' : 'is'} dark, and ${n} is the **last chance** to help. Put a camera here.`, view(i), m(), { g: 1 }); }
      else if (k.some(c => S[c] === 'camera')) { S[i] = 'lit'; add('lit', `A child of ${n} has a camera. So ${n} is **lit**, and doesn’t need its own.`, view(i), m(), { g: 1 }); }
      else { S[i] = 'dark'; add('dark', k.length ? `The children of ${n} are lit, but they have no camera. ${n} stays **dark** and hopes for a parent.` : `${n} is a leaf. Nobody sees it yet, so it’s **dark**. Its parent will take care of it.`, view(i), m(), { g: 1 }); }
    }
    S[0] = 'camera'; cams++; add('root', 'The root is dark, and it has no parent. It gets a camera of its own.', view(0), m(), { g: 1 });
    add('done', `Everything is seen with **${cams}** cameras. 🎉`, view(-1) + facts({ Cameras: cams }), m(), { win: 1 });
    return cams;
  }, expect: 3,
  quiz: [['One child is dark, and the other has a camera. What does the node report?', ['Camera', 'Lit', 'Dark'], 0, 'The dark child has no other hope. That’s why the code checks for dark children first.'],
    ['What would happen if a missing child counted as **dark**?', ['Nothing would change at all', 'The root would never get a camera', 'Every leaf would get a camera'], 2, 'Leaves have two missing children, and they’d try to rescue them.']],
  practice: [[814, 'Binary Tree Pruning', 'binary-tree-pruning', 'Medium'], [1325, 'Delete Leaves With a Given Value', 'delete-leaves-with-a-given-value', 'Medium'], [366, 'Find Leaves of Binary Tree', 'find-leaves-of-binary-tree', 'Medium', 1]],
},
{
  id: 'full-report', emoji: '📋', name: 'Ask for a full report', group: 'Send it up, send it down',
  signal: 'Check something for every subtree at once', lc: [1373, 'Maximum Sum BST in Binary Tree', 'maximum-sum-bst-in-binary-tree', 'Hard'],
  idea: ['You could check for each node if its subtree is a search tree. But then you look at the same nodes again and again, and it takes O(n²).',
    'Ask yourself instead: **what would I need to know from my children** to decide in one glance? Is each of them a search tree? What’s the largest value on the left, and the smallest on the right? And the sums, because that’s the question.',
    'So let every call return exactly that report. The parent checks it, builds its own report from it, and passes it on. Each node is visited once.'],
  up: 'A report: is it a search tree, its smallest and largest value, and its sum.', down: 'Nothing.', why: 'Left’s largest and right’s smallest are the only two values that could break the rule here.', cost: 'O(n) time, and O(height) space for the calls.',
  problem: 'Find the largest sum of any subtree that is a **search tree**. Here: `[1, 4, 3, 2, 4, 2, 5, null, null, null, null, null, null, 4, 6]`.',
  trap: 'Compare with the **largest** value on the left, not with the left child. And an empty tree reports smallest = ∞ and largest = −∞, so it never gets in the way.',
  code: `from collections import namedtuple
Report = namedtuple("Report", "is_bst low high total")
def maxSumBST(root):
    best = 0¤init
    def report(node):
        nonlocal best
        if not node:
            return Report(True, inf, -inf, 0)
        left, right = report(node.left), report(node.right)
        if (left.is_bst and right.is_bst
                and left.high < node.val < right.low):
            low = min(left.low, node.val)¤yes
            high = max(right.high, node.val)¤yes
            total = left.total + node.val + right.total¤yes
            best = max(best, total)¤yes
            return Report(True, low, high, total)¤yes
        return Report(False, 0, 0, 0)¤no
    report(root)
    return best¤done`, jump: 'Next node ⏭',
  run(add) {
    const T = bin([1, 4, 3, 2, 4, 2, 5, null, null, null, null, null, null, 4, 6]), R = {}; let best = 0, at = -1; const none = [true, Infinity, -Infinity, 0];
    const view = (n, w) => tree(T, { cls: i => w ? under(T, w).includes(i) ? 'hit' : 'dim' : i === n ? 'now' : R[i] ? R[i][0] ? 'hit' : 'bad' : '', sub: i => R[i] ? R[i][0] ? R[i][1] === R[i][2] ? `only ${R[i][1]}` : `${R[i][1]} to ${R[i][2]}` : '✗' : '' });
    const m = r => panel('📋', 'The report', chips(!r ? [['best', best]] : r[0] ? [['BST', 'yes', 'g2'], ['low', r[1]], ['high', r[2]], ['sum', r[3]], ['best', best]] : [['BST', 'no', 'miss'], ['best', best]]));
    add('init', 'Under each finished node, you’ll see the range of its values, or ✗ if it’s not a search tree.', view(-1), m());
    for (const i of postorder(T)) {
      const a = R[T[i].l] || none, b = R[T[i].r] || none, v = T[i].v, leaf = T[i].l < 0 && T[i].r < 0;
      if (a[0] && b[0] && a[2] < v && v < b[1]) {
        const sum = a[3] + v + b[3], more = sum > best; if (more) { best = sum; at = i; } R[i] = [true, Math.min(a[1], v), Math.max(b[2], v), sum];
        add('yes', leaf ? `A single node is always a search tree. Sum **${sum}**.${more ? ' The best so far.' : ''}` : `${a[2] > -Infinity ? `Left goes up to ${a[2]}, smaller than ${v}. ` : ''}${b[1] < Infinity ? `Right starts at ${b[1]}, larger than ${v}. ` : ''}It’s a search tree with the sum **${sum}**.${more ? ' A new best.' : ''}`, view(i), m(R[i]), { g: 1 });
      } else { const why = !a[0] || !b[0] ? `The ${!a[0] ? 'left' : 'right'} part isn’t a search tree, so this can’t be one either` : a[2] >= v ? `Left goes up to ${a[2]}, and that isn’t smaller than ${v}` : `Right starts at ${b[1]}, and that isn’t larger than ${v}`; R[i] = [false]; add('no', `${why}. **No.**`, view(i), m(R[i]), { g: 1 }); }
    }
    add('done', `The best search tree has the sum **${best}**. 🎉`, view(-1, at) + facts({ 'Best sum': best }), m(), { win: 1 });
    return best;
  }, expect: 20,
  quiz: [['Why isn’t it enough to compare a node with its two children?', ['One of the children might be missing, and then it crashes', 'A deeper node on the left may still be too large', 'Two nodes may have the same value'], 1, 'The rule holds for the **whole** left part. Its largest value is what matters.'],
    ['Why does an empty tree report smallest = ∞?', ['So the check `node.val < smallest` always passes', 'So the sum of the search tree doesn’t change', 'So the code can tell that one of the children is missing'], 0, 'It works like the 0 in a sum: it’s there, but it changes nothing.']],
  practice: [[2265, 'Count Nodes Equal to Average of Subtree', 'count-nodes-equal-to-average-of-subtree', 'Medium'], [110, 'Balanced Binary Tree', 'balanced-binary-tree', 'Easy'], [98, 'Validate Binary Search Tree', 'validate-binary-search-tree', 'Medium'], [333, 'Largest BST Subtree', 'largest-bst-subtree', 'Medium', 1]],
},
{
  id: 'pass-it-down', emoji: '🎒', name: 'Pack a bag for the way down', group: 'Send it up, send it down',
  signal: 'A node compared with its ancestors', lc: [1026, 'Maximum Difference Between Node and Ancestor', 'maximum-difference-between-node-and-ancestor', 'Medium'],
  idea: ['Some questions are about what lies **above** a node. Its subtree can’t answer that. So don’t wait for a report from below. Pack what matters into the arguments, and **carry it down**.',
    'What do you need from all your ancestors? Not the whole list. For the largest difference, only two of them can matter: the **smallest** and the **largest** value on the way.',
    'At the end of each path, the answer is simply largest minus smallest. One of the two is above the other, so it’s always a valid pair. You don’t even have to compare at every node.'],
  up: 'The best difference found below.', down: 'The smallest and the largest value so far.', why: 'On one path, any two nodes are ancestor and descendant.', cost: 'O(n) time, and O(height) space for the calls.',
  problem: 'Find the largest difference between a node and one of its ancestors. Here: `[8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13]`.',
  trap: 'Pass the values as **arguments**, not as shared variables. Then each branch has its own bag, and there’s nothing to undo when you come back.',
  code: `def maxAncestorDiff(root):
    def widest_gap(node, low, high):
        if not node:¤end
            return high - low¤end
        low, high = min(low, node.val), max(high, node.val)¤down
        return max(widest_gap(node.left, low, high),
                   widest_gap(node.right, low, high))
    return widest_gap(root, root.val, root.val)¤done`, jump: 'Next path end ⏭',
  run(add) {
    const T = bin([8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13]), B = {}; let best = 0, w = 0;
    const view = (n, o = {}) => { const p = above(T, n); return tree(T, { cls: i => i === n ? 'now' : p.includes(i) ? 'a' : B[i] ? 'dim' : '', sub: i => p.includes(i) ? `${B[i][0]} to ${B[i][1]}` : '', line: i => p.includes(i) ? 'hot' : '', ...o }); };
    const m = b => panel('🎒', 'In the bag', chips([['low', b ? b[0] : '–'], ['high', b ? b[1] : '–'], ['best', best || '–']]));
    add('down', 'Start at the root with an empty path. The bag holds the smallest and the largest value so far.', view(-1), m());
    (function go(i, lo, hi) {
      const v = T[i].v, l = Math.min(lo, v), h = Math.max(hi, v), leaf = T[i].l < 0 && T[i].r < 0; B[i] = [l, h];
      add('down', i ? `The ${v} ${v < lo ? 'is a **new smallest**' : v > hi ? 'is a **new largest**' : 'changes nothing'}. The bag says ${l} to ${h}.` : `The ${v} is both the smallest and the largest.`, view(i), m([l, h]));
      if (leaf) { const more = h - l > best; if (more) { best = h - l; w = i; } add('end', `The path ends here: ${h} − ${l} = **${h - l}**.${more ? ' The best so far.' : ''}`, view(i), m([l, h]), { g: 1 }); return; }
      if (T[i].l >= 0) go(T[i].l, l, h); if (T[i].r >= 0) go(T[i].r, l, h);
    })(0, 8, 8);
    const p = above(T, w); add('done', `The largest difference is **${best}**, between ${B[w][1]} and ${B[w][0]}. 🎉`, view(-1, { cls: i => p.includes(i) && B[w].includes(T[i].v) ? 'hit' : 'dim' }) + facts({ Answer: best }), m(B[w]), { win: 1 });
    return best;
  }, expect: 7,
  quiz: [['When do you need the bag, and when a report from below?', ['The bag for ancestors, the report for subtrees', 'The bag for small trees, the report for large ones', 'It’s always a matter of taste'], 0, 'Ask where the information lives: above the node or below it.'],
    ['You carry a **list** of all values on the path, and append to it. What must you do?', ['Sort the list again before every comparison', 'Remove the value again on the way back', 'Copy it back into the tree'], 1, 'All branches share the same list. Numbers don’t have that problem, because every call gets its own.']],
  practice: [[1448, 'Count Good Nodes in Binary Tree', 'count-good-nodes-in-binary-tree', 'Medium'], [129, 'Sum Root to Leaf Numbers', 'sum-root-to-leaf-numbers', 'Medium'], [1372, 'Longest ZigZag Path in a Binary Tree', 'longest-zigzag-path-in-a-binary-tree', 'Medium']],
},
{
  id: 'undo-on-the-way-out', emoji: '🧭', name: 'Undo it on the way out', group: 'Send it up, send it down',
  signal: 'Paths that start and end anywhere', lc: [437, 'Path Sum III', 'path-sum-iii', 'Medium'],
  idea: ['From the root to any node, there’s just one path. So that path is like an array, and everything you know about arrays works on it. Count subarrays with a given sum? **Prefix sums and a map.**',
    'Walk down with a running total. If `total − target` is already in the map, then a path that ends here has exactly the target sum.',
    'But the tree has branches, and a total from the left branch means nothing on the right. So when you **leave a node, take its total out again**. The map then always describes just the path from the root to where you stand.'],
  up: 'How many good paths were found below.', down: 'The running total. The map is shared.', why: 'After the undo, the map holds only the ancestors of the current node.', cost: 'O(n) time. The idea needs O(height) space, but entries with a 0 stay in the table.',
  problem: 'Count the paths that go downward and add up to `target`. They can start and end anywhere. Here: `[10, 5, -3, 3, null, null, 11, 3, null, 5]` with `target = 8`.',
  trap: 'Look up **before** you add your own total. If the target is 0, you’d count an empty path otherwise.',
  code: `def pathSum(root, target):
    seen = Counter([0])¤init
    def count_paths(node, total):
        if not node:
            return 0
        total += node.val¤look
        found = seen[total - target]¤look
        seen[total] += 1¤look
        found += count_paths(node.left, total)
        found += count_paths(node.right, total)
        seen[total] -= 1¤undo
        return found¤undo
    return count_paths(root, 0)¤done`, jump: 'Next node ⏭',
  run(add) {
    const T = bin([10, 5, -3, 3, null, null, 11, 3, null, 5]), S = {}, left = new Set(), seen = [[0, 'start']]; let c = 0;
    const view = (n, path = []) => { const p = above(T, n); return tree(T, { cls: i => path.includes(i) ? 'hit' : i === n ? 'now' : left.has(i) ? 'dim' : p.includes(i) ? 'a' : '', sub: i => i in S && !left.has(i) ? `= ${S[i]}` : '' }); };
    const m = hot => panel('🧭', 'Totals on the current path', chips(seen.map(([t]) => [t, undefined, t === hot ? 'got' : ''])) ) ;
    add('init', 'Before the root, the running total is **0**. It has to be in the map.', view(-1), m());
    (function go(i, sum) {
      const t = sum + T[i].v, want = t - 8, hit = seen.find(s => s[0] === want), p = above(T, i); S[i] = t; const from = hit ? p.filter((x, k) => k >= seen.indexOf(hit)) : [];
      if (hit) c++; const old = m(want); seen.push([t, i]);
      add('look', `The total is **${t}**. Do we have ${t} − 8 = ${num(want)}? ${hit ? `**Yes!** So ${from.map(x => num(T[x].v)).join(' + ')} = 8.` : T[i].v === 5 && T[i].d === 3 ? '**No.** The 15 was in the left branch, and we took it out.' : 'No.'} Then add ${t} to the map.`, view(i, from), hit ? old : m(), { g: 1 });
      if (T[i].l >= 0) go(T[i].l, t); if (T[i].r >= 0) go(T[i].r, t);
      seen.pop(); left.add(i); if (i) add('undo', `Done with the ${num(T[i].v)}. Go back up and **take ${t} out** of the map.`, view(T[i].p), m());
    })(0, 0);
    left.clear(); for (const k in S) delete S[k]; add('done', `We found **${c}** paths. 🎉`, view(-1) + facts({ Paths: c }), m(), { win: 1 });
    return c;
  }, expect: 2,
  quiz: [['What goes wrong if you forget to undo?', ['The code runs forever', 'You find paths that jump between branches', 'You miss the paths that start at the root'], 1, 'A total from the left branch would match on the right, but no downward path connects them.'],
    ['How many entries can the map have at most at one time?', ['As many as there are nodes in the whole tree', 'As many as there are leaves', 'The height of the tree, plus one or two'], 2, 'Only the current path is in there, plus the 0 at the start.']],
  practice: [[112, 'Path Sum', 'path-sum', 'Easy'], [113, 'Path Sum II', 'path-sum-ii', 'Medium'], [1457, 'Pseudo-Palindromic Paths in a Binary Tree', 'pseudo-palindromic-paths-in-a-binary-tree', 'Medium']],
},
// ------------------------------------------------------------------ find your way around
{
  id: 'who-hears-both', emoji: '📣', name: 'Who hears both names?', group: 'Find your way around',
  signal: 'The closest common ancestor', lc: [236, 'Lowest Common Ancestor of a Binary Tree', 'lowest-common-ancestor-of-a-binary-tree', 'Medium'],
  idea: ['In a search tree, the values show you the way. Here they don’t. So let the two nodes **shout their names up the tree**. Everybody passes on what they hear.',
    'Most nodes hear nothing, or one name from one side. But exactly one node hears a name from the left **and** one from the right. That’s where the two paths meet, so that’s the answer.',
    'From then on, that node shouts its own name, and everyone above just passes it on. One detail makes the code so short: when you reach `p` or `q`, you can stop. If the other one is below it, then this node is the answer anyway.'],
  up: 'A node: `p`, `q`, the answer, or nothing.', down: 'Nothing.', why: 'The two paths to the root join at exactly one lowest node.', cost: 'O(n) time, and O(height) space for the calls.',
  problem: 'Find the lowest node that has both `p` and `q` in its subtree. Here: `[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]` with `p = 6` and `q = 4`.',
  trap: 'This relies on both nodes being **in the tree**. If one might be missing, a returned `p` could mean “found p, but no q”. Then you have to count.',
  code: `def lowestCommonAncestor(root, p, q):
    if root in (None, p, q):¤found
        return root¤found
    left = lowestCommonAncestor(root.left, p, q)
    right = lowestCommonAncestor(root.right, p, q)
    if left and right:¤both
        return root¤both
    return left or right¤pass`, jump: 'Next node ⏭',
  run(add) {
    const T = bin([3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]), H = {}; const name = x => x === null ? '–' : `“${x}”`;
    const view = (n, w) => tree(T, { cls: i => i === w ? 'hit' : i === n ? 'now' : [6, 4].includes(T[i].v) ? 'b' : i in H ? H[i] === null ? 'dim' : 'a' : '', sub: i => i in H ? name(H[i]) : '' });
    const m = (l, r) => panel('📣', 'What this node hears', chips([['left', l ?? 'nothing'], ['right', r ?? 'nothing']]));
    add('found', 'We look for the 6 and the 4 (pink). Under each finished node, you’ll see what it shouts up.', view(-1), m()); let w;
    for (const i of postorder(T)) {
      const v = T[i].v, l = H[T[i].l] ?? null, r = H[T[i].r] ?? null;
      if (v === 6 || v === 4) { H[i] = v; add('found', `This is one of the two. It shouts **its own name** and doesn’t look any further down.`, view(i), m(), { g: 1 }); }
      else if (l !== null && r !== null) { H[i] = v; w = i; add('both', `The ${v} hears ${l} from the left **and** ${r} from the right. This is where the paths meet!`, view(i), m(l, r), { g: 1 }); }
      else { H[i] = l ?? r; add('pass', H[i] === null ? `The ${v} hears nothing, so it says nothing.` : `The ${v} hears only “${H[i]}”, from the ${l !== null ? 'left' : 'right'}. It **passes it on**.`, view(i), m(l, r), { g: 1 }); }
    }
    add('pass', `The root passes on **${H[0]}**, and that’s the answer. 🎉`, view(-1, w), m(H[T[0].l], H[T[0].r]), { win: 1 });
    return H[0];
  }, expect: 5,
  quiz: [['`q` is somewhere below `p`. What does the code do?', ['It finds both and returns `q`, the lower one', 'It finds both and returns the parent of `p`', 'It returns `p` without ever seeing `q`'], 2, 'And that’s right: a node counts as its own ancestor.'],
    ['How do you get the path from one node to another?', ['Up to the common ancestor, then down', 'Up to the root of the tree, and then down', 'Sort both nodes by their value'], 0, 'Every path in a tree has one highest point. So first find it, and the rest is easy.']],
  practice: [[235, 'Lowest Common Ancestor of a Binary Search Tree', 'lowest-common-ancestor-of-a-binary-search-tree', 'Medium'], [1123, 'Lowest Common Ancestor of Deepest Leaves', 'lowest-common-ancestor-of-deepest-leaves', 'Medium'], [2096, 'Step-By-Step Directions From a Binary Tree Node to Another', 'step-by-step-directions-from-a-binary-tree-node-to-another', 'Medium'], [1644, 'Lowest Common Ancestor of a Binary Tree II', 'lowest-common-ancestor-of-a-binary-tree-ii', 'Medium', 1]],
},
{
  id: 'walk-in-all-directions', emoji: '💧', name: 'Forget about the root', group: 'Find your way around',
  signal: 'Distance from some node, not from the root', lc: [863, 'All Nodes Distance K in Binary Tree', 'all-nodes-distance-k-in-binary-tree', 'Medium'],
  idea: ['Tree nodes know their children, but not their parent. So from a node in the middle, you can’t go up, and half of the neighbors are out of reach.',
    'Fix that first. Walk through the tree once and note for every node **all its neighbors**: parent and children. Now it isn’t a tree anymore. It’s a graph, and no node is special.',
    'Then drop a stone into the water. Ring by ring, visit all the neighbors that are new. After `k` rings, you’re done. The ring doesn’t care what’s up or down.'],
  up: 'Nothing. The first pass only writes down neighbors.', down: 'The parent, so the child can note it.', why: 'In a tree, there’s just one path between two nodes, so the first visit is the shortest.', cost: 'O(n) time and space.',
  problem: 'Return all nodes that are exactly `k` edges away from `target`. Here: `[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]` with `target = 5` and `k = 3`.',
  trap: 'Remember where you’ve been. Without `seen`, the ring runs straight back to where it came from.',
  code: `def distanceK(root, target, k):
    neighbors = defaultdict(list)¤init
    def link(node, parent):
        if not node:
            return
        if parent:
            neighbors[node].append(parent)¤link
            neighbors[parent].append(node)¤link
        link(node.left, node)
        link(node.right, node)
    link(root, None)¤link
    ring, seen = [target], {target}¤start
    for _ in range(k):
        ring = [near for node in ring¤ring
                for near in neighbors[node]¤ring
                if near not in seen]¤ring
        seen.update(ring)¤ring
    return [node.val for node in ring]¤done`, jump: 'Next ring ⏭',
  run(add) {
    const T = bin([3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]), D = {}; let rg = [], k = 0;
    const near = i => [T[i].p, T[i].l, T[i].r].filter(j => j >= 0);
    const view = (w, all) => tree(T, { cls: i => rg.includes(i) ? w ? 'hit' : 'now' : i in D ? 'a' : '', sub: i => i in D ? D[i] : '', line: i => all ? 'hot' : '' });
    const m = () => panel('💧', 'The ring', chips([['distance', rg.length ? k : '–'], ['nodes', rg.map(i => T[i].v).join(' ') || '–']]));
    add('init', 'From the 5, we can only see the 6 and the 2. The way **up** is missing.', view(), m());
    add('link', 'One pass through the tree: every child notes its parent, and every parent its child. Now all lines work **both ways**.', view(0, 1), m(), { g: 1 });
    rg = [1]; D[1] = 0; add('start', 'Drop the stone at the **5**.', view(), m(), { g: 1 });
    for (k = 1; k < 4; k++) { rg = rg.flatMap(near).filter(j => !(j in D)); rg.forEach(j => D[j] = k); add('ring', `Ring ${k}: **${rg.map(i => T[i].v).join(', ')}**.${k === 1 ? ' Two are below, and one is above.' : k === 2 ? ' The ring grows down on one side, and over the root on the other.' : ''}`, view(), m(), { g: 1 }); } k = 3;
    const out = rg.map(i => T[i].v); add('done', `Exactly 3 edges away: **${out.join(' and ')}**. 🎉`, view(1), m(), { win: 1 });
    return out;
  }, expect: [0, 8],
  quiz: [['A leaf catches fire, and it spreads to all neighbors each minute (LC 2385). When is everything burned?', ['When the ring reaches the root', 'When there’s no new ring anymore', 'After as many minutes as there are leaves'], 1, 'Count the rings until one is empty. The last one is the farthest node.'],
    ['Why can’t the same node show up twice in one ring?', ['The list removes doubles by itself', 'Because `k` is smaller than the height', 'There’s only one path to every node'], 2, 'In a general graph it could, and then you’d have to add to `seen` right away.']],
  practice: [[2385, 'Amount of Time for Binary Tree to Be Infected', 'amount-of-time-for-binary-tree-to-be-infected', 'Medium'], [1530, 'Number of Good Leaf Nodes Pairs', 'number-of-good-leaf-nodes-pairs', 'Medium'], [742, 'Closest Leaf in a Binary Tree', 'closest-leaf-in-a-binary-tree', 'Medium', 1]],
},
{
  id: 'three-regions', emoji: '✂️', name: 'One node, three regions', group: 'Find your way around',
  signal: 'What’s left if a node is removed?', lc: [1145, 'Binary Tree Coloring Game', 'binary-tree-coloring-game', 'Medium'],
  idea: ['Take a node out of a binary tree, and it falls apart into at most **three pieces**: the left subtree, the right subtree, and everything above. There’s no way around the node.',
    'You get the sizes of the first two by counting. The third needs no counting at all: it’s **all the rest**, `n − 1 − left − right`. This subtraction is the whole trick.',
    'In this game, your opponent starts at `x`. If you take a node next to `x`, you block that door, and one whole region is yours. So take the largest one, and check if it’s more than half.'],
  up: 'The size of the subtree.', down: 'Nothing.', why: 'Every path from one region to another goes through the removed node.', cost: 'O(n) time, and O(height) space for the calls.',
  problem: 'Two players color nodes in turns, always next to a node of their own. The first one starts at `x`. Can you win if you go second? Here: `1` to `11`, level by level, with `x = 3`.',
  trap: 'Don’t forget the third region, **above** the node. It’s often the largest one.',
  code: `def btreeGameWinningMove(root, n, x):
    parts = []¤init
    def size(node):
        if not node:
            return 0
        left, right = size(node.left), size(node.right)
        if node.val == x:
            above = n - 1 - left - right¤split
            parts.extend([left, right, above])¤split
        return left + 1 + right¤count
    size(root)
    return max(parts) > n // 2¤done`, jump: 'Next step ⏭',
  run(add) {
    const T = bin(range(1, 11)), S = {}, x = 2, L = under(T, T[x].l), R = under(T, T[x].r), in3 = new Set(under(T, x)); let parts;
    const view = (n, reg = 0) => tree(T, { cls: i => i === x ? 'bad' : i === n ? 'now' : reg ? L.includes(i) ? 'a' : R.includes(i) ? 'b' : reg > 1 && !in3.has(i) ? 'hit' : '' : i in S ? 'dim' : '', sub: i => i in S && !reg ? S[i] : '', cut: i => reg > 0 && (i === x || T[i].p === x) });
    const m = () => panel('✂️', 'The three regions', chips(parts ? [['left', parts[0], 'g0'], ['right', parts[1], 'g1'], ['above', parts[2] ?? '?', parts[2] ? 'g2' : '']] : []));
    add('init', 'The opponent takes the **3** (red). Let’s see what that leaves for us.', view(-1), m());
    for (const i of postorder(T)) { const l = S[T[i].l] || 0, r = S[T[i].r] || 0; S[i] = l + r + 1; if (i && i !== x && T[i].d < 3) add('count', `The subtree of the ${T[i].v} has ${l} + 1 + ${r} = **${s1(S[i], 'node')}**.`, view(i), m());
      if (i === x) { parts = [l, r]; add('split', 'Now take the 3 out. Below it, there are two small regions with **1** node each.', view(-1, 1), m(), { g: 1 }); parts = [l, r, 10 - l - r]; add('split', 'And the rest? No counting: 11 − 1 − 1 − 1 = **8**. That’s the region above.', view(-1, 2), m(), { g: 1 }); } }
    const win = Math.max(...parts) > 5;
    add('done', `We take the **1**, right next to the 3, and block the way up. Then 8 nodes are ours, more than half of 11. **We win!** 🎉`, view(-1, 2) + facts({ 'Our nodes': 8 }), m(), { win: 1 });
    return win;
  }, expect: true,
  quiz: [['The regions have 5, 2 and 3 nodes, so `n = 11`. Can the second player win?', ['Yes, because 5 is the largest region', 'No, because 5 isn’t more than half of 11', 'Yes, by taking two of the regions at once'], 1, 'The opponent would get the other 6. You need at least 6 yourself.'],
    ['You remove an edge instead. How many pieces do you get?', ['Exactly two', 'At most three', 'It depends on the edge'], 0, 'One is the subtree below, and the other is `n` minus its size. That’s how you split a tree in two.']],
  practice: [[2049, 'Count Nodes With the Highest Score', 'count-nodes-with-the-highest-score', 'Medium'], [2872, 'Maximum Number of K-Divisible Components', 'maximum-number-of-k-divisible-components', 'Hard'], [663, 'Equal Tree Partition', 'equal-tree-partition', 'Medium', 1]],
},
{
  id: 'move-the-root', emoji: '🪴', name: 'Move the root', group: 'Find your way around',
  signal: 'The same question for every node', lc: [834, 'Sum of Distances in Tree', 'sum-of-distances-in-tree', 'Hard'],
  idea: ['For one node, the sum of all distances is easy: one walk through the tree. For all of them, that’s O(n²). But neighbors have **almost the same answer**. So calculate it once, and then only the difference.',
    'Move from a parent to its child `node`. Everybody in the subtree of `node` gets **one step closer**, and everybody else gets one step further away. So the sum changes by `− size[node] + (n − size[node])`.',
    'That gives you two passes. The first goes **up** and collects sizes and the answer for the root. The second goes **down** and turns each parent’s answer into the child’s. It’s called rerooting.'],
  up: 'First pass: the size, and the sum of distances inside the subtree.', down: 'Second pass: the finished answer of the parent.', why: 'Crossing one edge changes every distance by exactly 1.', cost: 'O(n) time and space.',
  problem: 'For every node, return the sum of its distances to all the others. Here: 6 nodes, with the edges `0–1`, `0–2`, `2–3`, `2–4` and `2–5`.',
  trap: 'In the second pass, go from **top to bottom**. The parent’s answer must be final before the child uses it.',
  code: `def sumOfDistancesInTree(n, edges):
    neighbors = [[] for _ in range(n)]
    for a, b in edges:
        neighbors[a].append(b)
        neighbors[b].append(a)
    order, parent = [0], [-1] * n
    for node in order:
        for child in neighbors[node]:
            if child != parent[node]:
                parent[child] = node
                order.append(child)
    size, total = [1] * n, [0] * n¤init
    for node in reversed(order[1:]):
        above = parent[node]¤up
        size[above] += size[node]¤up
        total[above] += total[node] + size[node]¤up
    for node in order[1:]:
        closer = size[node]¤move
        farther = n - size[node]¤move
        total[node] = total[parent[node]] - closer + farther¤move
    return total¤done`, jump: 'Next node ⏭',
  run(add) {
    const P = [-1, 0, 0, 2, 2, 2], T = nary(P), n = 6, size = Array(n).fill(1), tot = Array(n).fill(0), ready = new Set(), sub = x => [x, ...range(0, 5).filter(j => P[j] === x).flatMap(sub)];
    const view = (o = {}) => tree(T, { cls: i => o.cls ? o.cls(i) : '', sub: i => o.down ? ready.has(i) ? `Σ ${tot[i]}` : '' : s1(size[i], 'node'), line: i => i === o.hot ? 'hot' : '' });
    const m = x => panel('🪴', x === undefined ? 'Two passes' : `Node ${x}`, chips(x === undefined ? [['1', 'up'], ['2', 'down']] : [['nodes below, with itself', size[x]], ['sum', tot[x]]]));
    add('init', 'Root the tree at 0. Every node counts itself: size 1.', view(), m());
    for (const x of [5, 4, 3, 2, 1]) { const p = P[x]; size[p] += size[x]; tot[p] += tot[x] + size[x]; add('up', `Node ${x} reports to node ${p}. ${size[x] === 1 ? 'One node is' : `All ${size[x]} nodes are`} **one step further** from ${p}, so add ${tot[x] ? `${tot[x]} + ` : ''}${size[x]}.`, view({ hot: x, cls: i => i === x ? 'a' : i === p ? 'now' : '' }), m(p), { g: x === 5 }); }
    ready.add(0); add('up', `The first pass is done. The answer for the **root** is ${tot[0]}.`, view({ down: 1, cls: i => i ? '' : 'hit' }), m(0), { g: 1 });
    for (const x of [1, 2, 3, 4, 5]) { const p = P[x], s = size[x]; tot[x] = tot[p] - s + n - s; ready.add(x); const near = sub(x); add('move', `Step from ${p} to ${x}. ${s === 1 ? '**1** node comes' : `**${s}** nodes come`} closer (blue), and **${n - s}** ${n - s === 1 ? 'moves' : 'move'} away: ${tot[p]} − ${s} + ${n - s} = **${tot[x]}**.`, view({ down: 1, hot: x, cls: i => near.includes(i) ? 'a' : 'b' }), m(x), { g: 1 }); }
    add('done', `All six answers after two passes: **${tot.join(', ')}**. 🎉`, view({ down: 1, cls: () => 'hit' }), m(), { win: 1 });
    return tot;
  }, expect: [8, 12, 6, 10, 10, 10],
  quiz: [['When does the sum get **smaller** by moving to a child?', ['When the child is a leaf', 'When its subtree has more than half of the nodes', 'When the child has a smaller number than its parent'], 1, 'Then more nodes come closer than move away. Follow that direction, and you find the best place in the tree.'],
    ['Which problems fit this trick?', ['Those where you can update the answer when crossing an edge', 'Only those that ask about distances', 'Only those where the tree is binary'], 0, 'For example, how many edges must be reversed, or how many guesses would be right, for every possible root.']],
  practice: [[1466, 'Reorder Routes to Make All Paths Lead to the City Zero', 'reorder-routes-to-make-all-paths-lead-to-the-city-zero', 'Medium'], [2858, 'Minimum Edge Reversals So Every Node Is Reachable', 'minimum-edge-reversals-so-every-node-is-reachable', 'Hard'], [2581, 'Count Number of Possible Root Nodes', 'count-number-of-possible-root-nodes', 'Hard']],
},
{
  id: 'peel-the-leaves', emoji: '🧅', name: 'Peel it like an onion', group: 'Find your way around',
  signal: 'Find the center of a tree', lc: [310, 'Minimum Height Trees', 'minimum-height-trees', 'Medium'],
  idea: ['Which node makes the best root, so that the tree gets as flat as possible? It must be somewhere in the **middle**. But how do you find the middle of a tree?',
    'From the outside. **Remove all the leaves at once.** Now other nodes have become leaves. Remove those as well, layer by layer, like peeling an onion.',
    'When only one or two nodes are left, you’ve reached the center. It can’t be three, because the outer ones would still be leaves. And each layer makes the tree flatter by one on every side.'],
  up: 'Nothing. There’s no recursion here.', down: 'Nothing. It’s a loop over layers of leaves.', why: 'Every longest path loses one node at both ends per round, so its middle stays.', cost: 'O(n) time and space.',
  problem: 'Any node can be the root. Return all roots that make the tree as flat as possible. Here: 8 nodes, with the edges `0–1`, `1–2`, `2–6`, `2–3`, `3–7`, `3–4` and `4–5`.',
  trap: 'Stop when **two or fewer** nodes are left, not when no leaves are left. Two connected nodes are both leaves, and they’d remove each other.',
  code: `def findMinHeightTrees(n, edges):
    if n == 1:
        return [0]
    neighbors = [set() for _ in range(n)]
    for a, b in edges:
        neighbors[a].add(b)
        neighbors[b].add(a)
    leaves = [node for node in range(n)¤init
              if len(neighbors[node]) == 1]¤init
    while n > 2:
        n -= len(leaves)¤peel
        next_leaves = []¤peel
        for node in leaves:
            neighbor = neighbors[node].pop()¤peel
            neighbors[neighbor].remove(node)¤peel
            if len(neighbors[neighbor]) == 1:¤peel
                next_leaves.append(neighbor)¤peel
        leaves = next_leaves¤next
    return leaves¤done`, jump: 'Next layer ⏭',
  run(add) {
    const P = [1, 2, -1, 2, 3, 4, 2, 3], T = nary(P), E = P.map((p, i) => [i, p]).filter(e => e[1] >= 0), gone = {}; let round = 0;
    const deg = i => E.filter(([a, b]) => (a === i || b === i) && !(a in gone) && !(b in gone)).length, live = () => range(0, 7).filter(i => !(i in gone)); let leaves = live().filter(i => deg(i) === 1);
    const view = (win, hl = true) => tree(T, { cls: i => win && !(i in gone) ? 'hit' : i in gone ? 'off' : hl && leaves.includes(i) ? 'now' : '', sub: i => i in gone ? `layer ${gone[i]}` : '', cut: i => i in gone || P[i] in gone });
    const m = () => panel('🧅', 'What’s left', chips([['nodes', live().length], ['leaves', leaves.join(' ') || '–']]));
    add('init', `Any node with a single neighbor is a leaf. Here: **${leaves.join(', ')}**.`, view(), m());
    while (live().length > 2) {
      round++; const l = leaves; l.forEach(i => gone[i] = round); leaves = []; add('peel', `Round ${round}: remove **${l.join(', ')}** all at once. ${s1(live().length, 'node')} left.`, view(), m(), { g: 1 });
      leaves = live().filter(i => deg(i) === 1); add('next', `Now **${leaves.join(' and ')}** have only one neighbor left. They’re the new leaves.`, view(), m());
    }
    add('done', `Two nodes are left: **${leaves.join(' and ')}**. Both make the tree as flat as it can be. 🎉`, view(1), m(), { win: 1 });
    return leaves;
  }, expect: [2, 3],
  quiz: [['The longest path in the tree has 7 nodes. How many centers are there?', ['One', 'Two', 'Seven'], 0, 'An odd path has one middle. With an even number of nodes, there are two.'],
    ['Where else do you peel layers like this?', ['In binary search, to find the middle', 'In a heap', 'In a course schedule'], 2, 'It’s the same idea as topological sorting: always remove what nothing else depends on.']],
  practice: [[207, 'Course Schedule', 'course-schedule', 'Medium'], [2603, 'Collect Coins in a Tree', 'collect-coins-in-a-tree', 'Hard'], [1245, 'Tree Diameter', 'tree-diameter', 'Medium', 1]],
},
{
  id: 'jump-in-powers', emoji: '🦘', name: 'Jump in powers of two', group: 'Find your way around',
  signal: 'The k-th ancestor, asked many times', lc: [1483, 'Kth Ancestor of a Tree Node', 'kth-ancestor-of-a-tree-node', 'Hard'],
  idea: ['Going up one parent at a time takes `k` steps, and with 50,000 questions about a deep tree, that’s too slow. Storing every ancestor of every node takes too much space.',
    'The middle way: for each node, store only the ancestors that are **1, 2, 4, 8, … steps** up. That’s about 16 numbers per node. And they’re cheap to get, because 8 up is just **4 up, and then 4 up again**.',
    'Any `k` is a sum of powers of two. 5 is 4 + 1, so two jumps are enough. Read the bits of `k`, and jump for every 1.'],
  up: 'Nothing. It’s a table, filled row by row.', down: 'Nothing.', why: 'Two jumps of the same length make one of double the length.', cost: 'O(n log n) time and space to prepare, then O(log k) per question.',
  problem: '`parent[i]` is the parent of node `i`. Build the table, then answer `getKthAncestor(node, k)`. Here: 8 nodes in one long branch, each below the one before, and the question is `(7, 5)`.',
  trap: 'You can jump **past the root**. Mark that as −1, and make sure that a jump from −1 stays −1. In Python, `last[-1]` would silently give you the last entry.',
  code: `class TreeAncestor:
    def __init__(self, n, parent):
        self.up = [parent]¤one
        for _ in range(n.bit_length()):
            last = self.up[-1]¤double
            twice = [-1 if halfway < 0 else last[halfway]¤double
                     for halfway in last]¤double
            self.up.append(twice)¤double

    def getKthAncestor(self, node, k):
        jump = 0¤ask
        while k and node >= 0:
            if k & 1:¤jump
                node = self.up[jump][node]¤jump
            k >>= 1¤bit
            jump += 1¤bit
        return node¤done`, jump: 'Next step ⏭',
  run(add) {
    const N = 8, up = [range(-1, N - 2)]; let node = -1, bars = [];
    const view = (o = {}) => row(range(0, N - 1), { label: 'The branch, with the root on the left', cls: i => i === node ? o.win ? 'hit' : 'now' : '', room: 1, bars })
      + up.map((r, k) => row(r.map(x => x < 0 ? '−1' : x), { label: `${2 ** k} up`, max: 60, cls: i => o.k === k && o.i === i ? 'now' : (o.src || []).some(([a, b]) => a === k && b === i) ? 'a' : 'slim ' + (r[i] < 0 ? 'dim' : '') })).join('');
    const m = (k = '–', b = '–') => panel('🦘', 'The question', chips([['still to go', k], ['in bits', b]]));
    add('one', 'The first row is the `parent` list itself: where you land **1 up**.', view(), m());
    up.push(up[0].map(p => p < 0 ? -1 : up[0][p])); add('double', '**2 up** is 1 up, twice. For node 7: 1 up is 6, and 1 up from there is **5**.', view({ k: 1, i: 7, src: [[0, 7], [0, 6]] }), m(), { g: 1 });
    up.push(up[1].map(p => p < 0 ? -1 : up[1][p])); add('double', '**4 up** is 2 up, twice. For node 7: 2 up is 5, and 2 up from there is **3**.', view({ k: 2, i: 7, src: [[1, 7], [1, 5]] }), m(), { g: 1 });
    node = 7; let k = 5, j = 0; add('ask', 'Now the question: the ancestor **5 up** from node 7. In bits, 5 is 101: so 4 + 1.', view(), m(k, '101'), { g: 1 });
    while (k) {
      if (k & 1) { const to = up[j][node], from = node; bars = [[to, from, ['a', '', 'hit'][j], `${2 ** j} up`]]; node = to; add('jump', `The last bit is 1. **Jump ${2 ** j}** up: from ${from} to **${to}**.`, view({ k: j, i: from }), m(k, k.toString(2)), { g: 1 }); }
      else add('bit', `The last bit is 0. **No jump** of ${2 ** j}.`, view(), m(k, k.toString(2)));
      k >>= 1; j++;
    }
    bars = [[2, 7, 'hit', '5 up']]; add('done', `Two jumps instead of five steps: the answer is **${node}**. 🎉`, view({ win: 1 }), m(0, '0'), { win: 1 });
    return node;
  }, expect: 2,
  quiz: [['How many jumps do you need for `k = 1000` at most?', ['1,000', '10', '500'], 1, '1,000 fits into 10 bits, and each 1 is a jump. It’s actually six.'],
    ['How does this help with the lowest common ancestor?', ['Bring both to the same depth, then jump together', 'Compare the two rows of the table number by number', 'Jump from both nodes straight to the root'], 0, 'Go from the largest jump to the smallest. In the end, both are right below their common ancestor.']],
  practice: [[50, 'Pow(x, n)', 'powx-n', 'Medium'], [2836, 'Maximize Value of Function in a Ball Passing Game', 'maximize-value-of-function-in-a-ball-passing-game', 'Hard'], [2846, 'Minimum Edge Weight Equilibrium Queries in a Tree', 'minimum-edge-weight-equilibrium-queries-in-a-tree', 'Hard']],
},
{
  id: 'a-subtree-is-a-range', emoji: '📏', name: 'A subtree is a range', group: 'Find your way around',
  signal: 'Many questions about whole subtrees', lc: [2458, 'Height of Binary Tree After Subtree Removal Queries', 'height-of-binary-tree-after-subtree-removal-queries', 'Hard'],
  idea: ['Write down the nodes in the order you **first visit** them: root, left, right. Something nice happens: every subtree sits together in **one block**. You enter it, visit all of it, and leave.',
    'So note two numbers per node: the position when you enter, and the position when you leave. Now the tree is an array, and “the subtree of 4” is just **a range**.',
    'And you know a lot about ranges. Removing a subtree means leaving out one block. What’s the greatest depth in the rest? The largest value **before** the block, or the largest **after** it. Both can be prepared in advance.'],
  up: 'Nothing. The calls write into the array.', down: 'The depth.', why: 'Between entering and leaving a node, you visit its subtree and nothing else.', cost: 'O(n) time to prepare, then O(1) per question.',
  problem: 'For each query, remove that node’s subtree. How high is the tree that’s left, in edges? Queries don’t affect each other. Here: `[1, 3, 4, 2, null, 6, 5, null, null, null, null, null, 7]` with `queries = [4, 3]`.',
  trap: 'The end of the range is the position **after** the last node of the subtree. Mix that up, and you’ll be off by one everywhere.',
  code: `def treeQueries(root, queries):
    depths, span = [], {}¤init
    def visit(node, depth):
        if not node:
            return
        start = len(depths)¤enter
        depths.append(depth)¤enter
        visit(node.left, depth + 1)
        visit(node.right, depth + 1)
        span[node.val] = start, len(depths)¤leave
    visit(root, 0)
    left = [0, *accumulate(depths, max)]¤best
    right = [*accumulate(depths[::-1], max)][::-1] + [0]¤best
    return [max(left[start], right[end])¤query
            for start, end in map(span.get, queries)]¤query`, jump: 'Next node ⏭',
  run(add) {
    const T = bin([1, 3, 4, 2, null, 6, 5, null, null, null, null, null, 7]), A = [], span = {}, out = [];
    const view = (n, o = {}) => tree(T, { cls: i => o.off && o.off.includes(i) ? 'off' : i === n ? 'now' : A.includes(i) ? 'a' : '', cut: i => o.off && o.off.includes(i) }) + row(range(0, 6).map(k => k in A ? T[A[k]].d : ''), { label: 'Depths, in the order of the visit', names: range(0, 6).map(k => k in A ? `(${T[A[k]].v})` : ''), cls: k => !(k in A) ? 'ghost' : o.off && o.off.includes(A[k]) ? 'off' : o.best && o.best.includes(k) ? 'hit' : A[k] === n ? 'now' : '', room: 1, bars: o.bar ? [o.bar] : [] });
    const m = () => panel('📏', 'Node: its range (the end isn’t included)', chips(Object.entries(span).map(([k, [a, b]]) => [k, `${a} to ${b}`])));
    add('init', 'We’ll visit root, left, right, and write down the depths in that order.', view(-1), m());
    (function go(i) {
      if (i < 0) return; const s = A.length; A.push(i); const leaf = T[i].l < 0 && T[i].r < 0;
      if (leaf) { span[T[i].v] = [s, s + 1]; add('enter', `The ${T[i].v} gets position **${s}**, with depth ${T[i].d}. It’s a leaf, so its range ends right away.`, view(i), m(), { g: 1 }); return; }
      add('enter', `The ${T[i].v} gets position **${s}**, with depth ${T[i].d}.`, view(i), m(), { g: 1 }); go(T[i].l); go(T[i].r);
      span[T[i].v] = [s, A.length]; add('leave', `Leave the ${T[i].v}. Its subtree fills positions **${s} to ${A.length - 1}**, all in one block.`, view(i, { bar: [s, A.length - 1, 'now', 'one block'] }), m());
    })(0);
    const d = A.map(i => T[i].d); add('best', 'Prepare the largest depth **up to** each position and **from** each position on. That’s two passes over the array.', view(-1), m(), { g: 1 });
    for (const q of [4, 3]) { const [a, b] = span[q], l = Math.max(0, ...d.slice(0, a)), r = Math.max(0, ...d.slice(b)), x = Math.max(l, r); out.push(x); const k = d.findIndex((y, j) => y === x && (j < a || j >= b));
      add('query', `Remove the ${q}: leave out positions ${a} to ${b - 1}. Before them, the largest depth is ${l}${b < 7 ? `, and after them ${r}` : ', and nothing comes after them'}. So the height is **${x}**.`, view(-1, { off: A.slice(a, b), best: [k] }), m(), { g: 1 }); }
    add('query', `The answers are **${out.join(' and ')}**, one lookup each. 🎉`, view(-1), m(), { win: 1 });
    return out;
  }, expect: [2, 3],
  quiz: [['The range of a node is 4 to 9 (9 not included). How big is its subtree?', ['4 nodes', '6 nodes', '5 nodes'], 2, 'End minus start. You get the size of every subtree for free.'],
    ['How do you check in O(1) whether `a` is an ancestor of `b`?', ['Compare the depths of the two nodes', 'See if the range of `b` lies inside that of `a`', 'Walk up from `b` one by one until you meet `a`'], 1, 'Ranges are nested or separate. They never overlap halfway.']],
  practice: [[1519, 'Number of Nodes in the Sub-Tree With the Same Label', 'number-of-nodes-in-the-sub-tree-with-the-same-label', 'Medium'], [2322, 'Minimum Score After Removals on a Tree', 'minimum-score-after-removals-on-a-tree', 'Hard'], [307, 'Range Sum Query - Mutable', 'range-sum-query-mutable', 'Medium']],
},
// ------------------------------------------------------------------ level by level
{
  id: 'number-the-seats', emoji: '💺', name: 'Number the seats', group: 'Level by level',
  signal: 'Positions and gaps in a level', lc: [662, 'Maximum Width of Binary Tree', 'maximum-width-of-binary-tree', 'Medium'],
  idea: ['A level-order walk gives you the nodes of a level, but not the **gaps** between them. To measure the width, you need to know where everybody would sit in a full tree.',
    'So give every node a seat number. The root sits on 0. The children of seat `i` sit on **`2i` and `2i + 1`**. Empty seats need no nodes. They’re just numbers that nobody has.',
    'Then the width of a level is last seat minus first seat, plus 1. It’s the same numbering that a heap uses to store a tree in an array.'],
  up: 'Nothing. It’s a loop over levels.', down: 'The seat number: `2i` to the left, `2i + 1` to the right.', why: 'A full level doubles every time, so each seat leads to exactly two below.', cost: 'O(n) time and space.',
  problem: 'The width of a level is the distance from its first to its last node, gaps included. Find the largest one. Here: `[1, 3, 2, 5, null, null, 9, 6, null, 7]`.',
  trap: 'In a deep tree, seat numbers double with every level and get huge. Python can take it, but other languages overflow. So **subtract the first seat** on every level.',
  code: `def widthOfBinaryTree(root):
    best, level = 0, [(root, 0)]¤init
    while level:
        first, last = level[0][1], level[-1][1]¤width
        best = max(best, last - first + 1)¤width
        below = []¤down
        for node, seat in level:¤down
            seat = 2 * (seat - first)¤down
            if node.left:¤down
                below.append((node.left, seat))¤down
            if node.right:¤down
                below.append((node.right, seat + 1))¤down
        level = below¤down
    return best¤done`, jump: 'Next level ⏭',
  run(add) {
    const T = [], S = {}, src = bin([1, 3, 2, 5, null, null, 9, 6, null, 7]); let best = 0, bw = 0;
    (function put(i, at, d, p) { const s = src[i], me = T.push({ v: s?.v, p, d, x: (at + .5) * 2 ** (3 - d) - .5, i, at, l: -1, r: -1 }) - 1; if (d < 3) { put(s ? s.l : -1, 2 * at, d + 1, me); put(s ? s.r : -1, 2 * at + 1, d + 1, me); } })(0, 0, 0, -1); T.w = 8;
    const real = i => T[i].i >= 0, level = d => range(0, T.length - 1).filter(i => T[i].d === d && real(i));
    const view = (d, o = {}) => { const L = d < 4 ? level(d) : [], a = L.length ? T[L[0]].at : 0, b = L.length ? T[L.at(-1)].at : -1; return tree(T, { cls: i => T[i].d === d && T[i].at >= a && T[i].at <= b ? real(i) ? o.win ? 'hit' : 'now' : 'ghost' : real(i) ? T[i].d < d ? 'a' : '' : 'none', text: i => real(i) ? T[i].v : '', sub: i => real(i) && i in S ? S[i] : '', cut: i => !real(i) }); };
    const m = () => panel('💺', 'Widest level so far', chips([['width', best || '–']]));
    S[0] = 0; add('init', 'The root gets seat **0**. Below each node, you’ll see its seat number.', view(0), m());
    for (let d = 0; d < 4; d++) {
      const L = level(d), a = S[L[0]], b = S[L.at(-1)], w = b - a + 1, more = w > best; if (more) { best = w; bw = d; }
      add('width', L.length > 1 ? `From seat ${a} to seat ${b}: ${b} − ${a} + 1 = **${w}** wide${w > L.length ? `, though only ${L.length} seats are taken` : ''}.` : 'One node, so the width is **1**.', view(d), m(), { g: 1 });
      if (d < 3) { const N = level(d + 1); N.forEach(i => { const p = T[i].p; S[i] = 2 * (S[p] - a) + (T[i].at % 2); }); add('down', `Hand out the next seats: **2 × seat** to the left, and one more to the right.${a ? ' First, we subtract the first seat.' : ''}`, view(d + 1), m()); }
    }
    add('done', `The widest level is **${best}** seats wide. 🎉`, view(bw, { win: 1 }) + facts({ Width: best }), m(), { win: 1 });
    return best;
  }, expect: 7,
  quiz: [['A node sits on seat 5. Where does its left child sit?', ['10', '11', '6'], 0, '2 × 5. The right child gets the 11.'],
    ['Why are you allowed to subtract the first seat on every level?', ['The first seat of a level is always number 0 anyway', 'It makes the tree less deep', 'It shifts all seats equally, so the distances stay'], 2, 'Shift the parents by s, and all their children move by 2s. The gaps don’t change.']],
  practice: [[987, 'Vertical Order Traversal of a Binary Tree', 'vertical-order-traversal-of-a-binary-tree', 'Hard'], [1104, 'Path In Zigzag Labelled Binary Tree', 'path-in-zigzag-labelled-binary-tree', 'Medium'], [958, 'Check Completeness of a Binary Tree', 'check-completeness-of-a-binary-tree', 'Medium']],
},
{
  id: 'use-the-finished-level', emoji: '🪜', name: 'Walk on the finished level', group: 'Level by level',
  signal: 'Level by level, but without a queue', lc: [117, 'Populating Next Right Pointers in Each Node II', 'populating-next-right-pointers-in-each-node-ii', 'Medium'],
  idea: ['A level-order walk needs a queue, and that queue can hold half the tree. But here, every node has a spare arrow, `next`. Once a level is connected, it **is** a queue: a linked list you can walk along.',
    'So stand on a finished level and build the one below. Walk from left to right, and tie each child you find to the end of the new level.',
    'You know the tool for that from the Linked List chapter: a **dummy** in front. Then you don’t care who the first child is, or how big the gaps are. When the level ends, go down to `dummy.next`.'],
  up: 'Nothing. It’s a loop over levels.', down: 'The first node of the next level.', why: 'The level above is always finished before you need it.', cost: 'O(n) time and O(1) space.',
  problem: 'Point `next` of every node at its right neighbor in the same level. Here: `[1, 2, 3, 4, 5, null, 7, 8, null, null, null, null, 9]`.',
  trap: 'Neighbors can have **different grandparents**, with big gaps in between. So don’t try to calculate who’s next. Just tie the children in the order you find them.',
  code: `def connect(root):
    head = root¤init
    while head:
        dummy = tail = Node(0)¤dummy
        while head:
            for child in (head.left, head.right):
                if child:
                    tail.next = child¤tie
                    tail = child¤tie
            head = head.next¤walk
        head = dummy.next¤down
    return root¤done`, jump: 'Next arrow ⏭',
  run(add) {
    const T = bin([1, 2, 3, 4, 5, null, 7, 8, null, null, null, null, 9]), nx = []; const V = i => T[i].v;
    const view = (h, t = -1, hot = -1, win) => tree(T, { cls: i => win ? 'hit' : i === h ? 'now' : i === t ? 'a' : '', next: nx.map(([a, b], k) => [a, b, k === hot ? 'hot' : '']) });
    const m = (h, t) => panel('🪜', 'Where we are', chips([['head', h >= 0 ? V(h) : 'None'], ['tail', t === undefined ? '–' : t < 0 ? 'dummy' : V(t)]]));
    add('init', 'The first level has just one node, so it’s already finished.', view(0), m(0));
    let L = [0];
    while (L.length) {
      let tail = -1; const down = []; add('dummy', `Walk along level **${L.map(V).join(', ')}**, with a new dummy for the level below.`, view(L[0]), m(L[0], -1));
      for (const h of L) {
        for (const c of [T[h].l, T[h].r]) if (c >= 0) { if (tail >= 0) nx.push([tail, c]); down.push(c); add('tie', tail < 0 ? `The ${V(h)} has the child **${V(c)}**. It’s the first one, so the dummy points at it.` : `Next child: the **${V(c)}**. Tie the ${V(tail)} to it${T[tail].p !== T[c].p ? '. They have different parents, and we don’t even notice' : ''}.`, view(h, c, tail >= 0 ? nx.length - 1 : -1), m(h, c), { g: 1 }); tail = c; }
        if (T[h].l < 0 && T[h].r < 0) add('walk', `The ${V(h)} has no children. Follow its \`next\` arrow.`, view(h, tail), m(h, tail));
      }
      L = down; add('down', L.length ? `The level is connected. Go down to the ${V(L[0])}.` : 'The dummy points at nothing, so there’s no level below. We’re done.', view(L.length ? L[0] : -1), m(L.length ? L[0] : -1));
    }
    add('done', 'Every node knows its right neighbor, and we never used a queue. 🎉', view(-1, -1, -1, 1), m(-1), { win: 1 });
    return nx.map(([a, b]) => [V(a), V(b)]);
  }, expect: [[2, 3], [4, 5], [5, 7], [8, 9]],
  quiz: [['What replaces the queue here?', ['The call stack that comes with the recursion', 'The `next` arrows of the level above', 'A second copy of the tree'], 1, 'The queue was always just the current level. Now the level holds itself together.'],
    ['How do you know that the last level is done?', ['`dummy.next` is still empty', 'The number of nodes is a power of two', 'The last node has no right child'], 0, 'If nobody tied a child to the dummy, there’s nothing below.']],
  practice: [[116, 'Populating Next Right Pointers in Each Node', 'populating-next-right-pointers-in-each-node', 'Medium'], [199, 'Binary Tree Right Side View', 'binary-tree-right-side-view', 'Medium'], [1161, 'Maximum Level Sum of a Binary Tree', 'maximum-level-sum-of-a-binary-tree', 'Medium']],
},
{
  id: 'compare-the-slopes', emoji: '⛷️', name: 'Compare two slopes', group: 'Level by level',
  signal: 'A complete tree, faster than O(n)', lc: [222, 'Count Complete Tree Nodes', 'count-complete-tree-nodes', 'Medium'],
  idea: ['In a complete tree, every level is full, except maybe the last, and that one is filled from the left. So most of the tree is **perfectly regular**, and regular things don’t need to be counted. A perfect tree with h levels has 2ʰ − 1 nodes.',
    'Slide down the **left edge** of both children and compare the heights. If they’re equal, the last level reaches into the right part, so the **left part is perfect**. If not, the **right part is perfect**, just one level shorter.',
    'Either way, you know half of the tree without looking at it. Add it, and go on in the other half. That’s binary search on a tree.'],
  up: 'Nothing. It’s a loop.', down: 'The half that isn’t perfect.', why: 'The last level has just one place where it stops, and it’s in one of the halves.', cost: 'O(log² n) time: log n rounds with a slide of log n each. O(1) space.',
  problem: 'Count the nodes of a complete tree without visiting all of them. Here: a tree with the numbers `1` to `10`.',
  trap: 'A perfect half has 2ʰ − 1 nodes, and the node you stand on makes it exactly **2ʰ**. Forget that one, and you lose a node per round.',
  code: `def countNodes(root):
    def height(node):
        levels = 0
        while node:
            levels += 1
            node = node.left
        return levels
    total = 0¤init
    while root:
        left_height = height(root.left)¤measure
        right_height = height(root.right)¤measure
        if left_height == right_height:
            total += 1 << left_height¤left
            root = root.right¤left
        else:
            total += 1 << right_height¤right
            root = root.left¤right
    return total¤done`, jump: 'Next round ⏭',
  run(add) {
    const T = bin(range(1, 10)), done = new Set(); let tot = 0, n = 0;
    const slide = i => i < 0 ? [] : [i, ...slide(T[i].l)];
    const view = (o = {}) => tree(T, { cls: i => done.has(i) ? 'hit' : i === n ? 'now' : (o.a || []).includes(i) ? 'a' : (o.b || []).includes(i) ? 'b' : '' });
    const m = (a = '–', b = '–') => panel('⛷️', 'Two slopes', chips([['left', a, 'g0'], ['right', b, 'g1'], ['total', tot]]));
    add('init', 'We won’t visit all of them. Whenever a part is perfect, we count it all at once and color it green.', view(), m());
    while (n >= 0) {
      const A = slide(T[n].l), B = slide(T[n].r), a = A.length, b = B.length, v = T[n].v;
      add('measure', `Stand on the ${v}. Slide down on the left: height **${a}**. On the right: height **${b}**.`, view({ a: A, b: B }), m(a, b), { g: 1 });
      const L = a === b, part = under(T, L ? T[n].l : T[n].r), add2 = 2 ** (L ? a : b); tot += add2; [n, ...part].forEach(i => done.add(i)); const go = L ? T[n].r : T[n].l; n = go;
      add(L ? 'left' : 'right', `${L ? 'Equal, so the **left** part is perfect' : 'Not equal, so the **right** part is perfect'}: ${part.length ? `${s1(part.length, 'node')}, plus the ${v} itself` : `empty, so just the ${v} itself`}. **+${add2}**.${go >= 0 ? ` Go on ${L ? 'right' : 'left'}.` : ''}`, view(), m(a, b));
    }
    add('done', `There are **${tot}** nodes. 🎉`, view() + facts({ Nodes: tot }), m(), { win: 1 });
    return tot;
  }, expect: 10,
  quiz: [['Both slopes have height 4. How many nodes do you add in this round?', ['15', '4', '16'], 2, 'The left part has 2⁴ − 1 = 15 nodes, and the node itself makes it 16.'],
    ['Why is one slide along the **left** edge enough to get the height?', ['The last level is filled from the left', 'The left part always has more nodes', 'All left children are leaves'], 0, 'If the last level has any node at all in this part, it has the leftmost one.']],
  practice: [[919, 'Complete Binary Tree Inserter', 'complete-binary-tree-inserter', 'Medium'], [111, 'Minimum Depth of Binary Tree', 'minimum-depth-of-binary-tree', 'Easy'], [540, 'Single Element in a Sorted Array', 'single-element-in-a-sorted-array', 'Medium']],
},
// ------------------------------------------------------------------ search trees
{
  id: 'spot-the-dips', emoji: '🔻', name: 'Spot the dips', group: 'Search trees',
  signal: 'Something is wrong in a search tree', lc: [99, 'Recover Binary Search Tree', 'recover-binary-search-tree', 'Medium'],
  idea: ['Read a search tree **left, root, right**, and you get a sorted list. That’s the key to most search tree problems: forget the tree, and think about the list.',
    'Here, two values were swapped. In a sorted list, that leaves traces: places where the next number is **smaller**. Call them dips. You only need to remember the last value to see one.',
    'Two far apart values make **two dips**. The large one is in front of the first dip, and the small one is behind the second. If the two were neighbors, there’s just one dip, and both are right there. One rule handles both cases: `first` is set once, and `second` every time.'],
  up: 'Nothing. We walk with a stack.', down: 'Nothing.', why: 'A value that’s too large breaks the order after it, and one that’s too small breaks it before.', cost: 'O(n) time and O(height) space.',
  problem: 'Exactly two values of a search tree were swapped by mistake. Put them back, without changing the shape. Here: `[4, 6, 2, 1, 3, 5, 7]`.',
  trap: 'At the first dip, set **both**: `first` and `second`. If you wait for a second dip, you’ll fail when the two are neighbors.',
  code: `def recoverTree(root):
    first = second = previous = None¤init
    stack, node = [], root¤init
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()¤visit
        if previous and previous.val > node.val:
            first = first or previous¤dip
            second = node¤dip
        previous, node = node, node.right¤visit
    first.val, second.val = second.val, first.val¤swap`, jump: 'Next dip ⏭',
  run(add) {
    const T = bin([4, 6, 2, 1, 3, 5, 7]), O = inorder(T); let f = -1, s = -1, seen = 0;
    const view = (n, o = {}) => { const c = i => o.win ? [f, s].includes(i) ? 'hit' : '' : i === f ? 'bad' : i === s ? 'b' : i === n ? 'now' : O.indexOf(i) < seen ? 'a' : ''; return tree(T, { cls: c }) + row(O.map((i, k) => k < seen ? T[i].v : ''), { label: 'Left, root, right', cls: k => k < seen ? c(O[k]) : 'ghost', room: 1, bars: o.dip ? [[o.dip - 1, o.dip, 'bad', 'dip!']] : [] }); };
    const m = () => panel('🔻', 'The two suspects', chips([['first', f < 0 ? '–' : T[f].v], ['second', s < 0 ? '–' : T[s].v]]));
    add('init', 'Read the tree from left to right. The numbers should only go **up**.', view(-1), m());
    O.forEach((i, k) => {
      seen = k + 1; const p = k ? T[O[k - 1]].v : -1, v = T[i].v;
      if (p > v) { const one = f < 0; if (one) f = O[k - 1]; s = i; add('dip', one ? `${v} after ${p}: a **dip**! The ${p} is too large for its place. The ${v} might be the other one, but we’re not sure yet.` : `${v} after ${p}: a **second dip**. So the ${v} is the one that’s too small. The ${T[f].v} stays our first suspect.`, view(i, { dip: k }), m(), { g: 1 }); }
      else add('visit', k ? `${v} after ${p}. Fine.` : `The first number is ${v}.`, view(i), m());
    });
    [T[f].v, T[s].v] = [T[s].v, T[f].v]; const out = O.map(i => T[i].v);
    add('swap', `Swap the two values, and the list is sorted again: **${out.join(', ')}**. 🎉`, view(-1, { win: 1 }), m(), { win: 1, g: 1 });
    return out;
  }, expect: [1, 2, 3, 4, 5, 6, 7],
  quiz: [['You read 1, 2, 4, 3, 5. Which two were swapped?', ['2 and 4', '4 and 3', '3 and 5'], 1, 'One dip only, so both suspects are right at the dip.'],
    ['How do you find the k-th smallest value in a search tree?', ['Sort all the values first, and then take number k', 'Go k steps to the left from the root', 'Read left, root, right, and stop at number k'], 2, 'The list is already sorted. You just stop reading early.']],
  practice: [[530, 'Minimum Absolute Difference in BST', 'minimum-absolute-difference-in-bst', 'Easy'], [501, 'Find Mode in Binary Search Tree', 'find-mode-in-binary-search-tree', 'Easy'], [1038, 'Binary Search Tree to Greater Sum Tree', 'binary-search-tree-to-greater-sum-tree', 'Medium']],
},
{
  id: 'borrow-the-next', emoji: '👑', name: 'Find an heir', group: 'Search trees',
  signal: 'Remove a node, but keep the order', lc: [450, 'Delete Node in a BST', 'delete-node-in-a-bst', 'Medium'],
  idea: ['Deleting a leaf is easy. With one child, that child simply moves up. But with **two children**, there are two orphans and only one free place.',
    'So don’t remove the node. **Replace its value** with one that fits: larger than everything on the left, smaller than everything on the right. The next larger value is perfect. You find it one step to the right, and then left as far as it goes.',
    'Then delete the heir from its old place. That’s always easy, because it has no left child. And note how the code is written: every call **returns the new top** of its subtree, and the parent just takes what it gets.'],
  up: 'The new root of this subtree.', down: 'The key to delete.', why: 'No value lies between a node and its heir, so nothing gets out of order.', cost: 'O(height) time and space.',
  problem: 'Delete the node with the given key, and keep it a search tree. Here: `[20, 10, 30, 5, 15, null, null, null, null, 12, 18, null, 13]` with `key = 10`.',
  trap: 'Always **store the result**: `root.left = …`. If you just call the function and drop what it returns, the parent still points at the old node.',
  code: `def deleteNode(root, key):
    if not root:
        return None
    if key < root.val:
        root.left = deleteNode(root.left, key)¤left
    elif key > root.val:
        root.right = deleteNode(root.right, key)¤right
    elif not root.left:¤one
        return root.right¤one
    elif not root.right:
        return root.left
    else:
        heir = root.right¤heir
        while heir.left:¤heir
            heir = heir.left¤heir
        root.val = heir.val¤copy
        root.right = deleteNode(root.right, heir.val)¤again
    return root¤done`, jump: 'Next step ⏭',
  run(add) {
    const T = bin([20, 10, 30, 5, 15, null, null, null, null, 12, 18, null, 13]), at = v => T.findIndex(t => t.v === v), ten = at(10), twelve = at(12), fifteen = at(15), th = at(13);
    const view = o => tree(T, { rows: 5, ...o }); const m = (k, h = '–') => panel('👑', 'The job', chips([['delete', k], ['heir', h]]));
    add('left', 'We look for the 10. It’s smaller than 20, so **go left**.', view({ cls: i => i === 0 ? 'now' : '' }), m(10), { g: 1 });
    add('heir', 'Found it. But it has **two children**, so we can’t just take it out.', view({ cls: i => i === ten ? 'bad' : i === at(5) || i === fifteen ? 'b' : '' }), m(10), { g: 1 });
    add('heir', 'Find the heir: one step **right**, then **left** as far as it goes.', view({ cls: i => i === ten ? 'bad' : i === fifteen ? 'a' : i === twelve ? 'hit' : '', line: i => i === fifteen || i === twelve ? 'hot' : '' }), m(10, 12), { g: 1 });
    T[ten].v = 12; add('copy', 'Write the **12** where the 10 was. Everything on the left is smaller, and everything on the right is larger. Only now there are two 12s.', view({ cls: i => i === ten ? 'now' : i === twelve ? 'bad' : '' }), m(12, 12), { g: 1 });
    add('again', 'So delete the old 12 from the right part. The same function does it.', view({ cls: i => i === ten ? 'now' : i === twelve ? 'bad' : i === fifteen ? 'a' : '' }), m(12));
    add('one', 'This one has **no left child**. So its right child, the 13, simply moves up. The 15 takes it as its new left child.', view({ cls: i => i === ten ? 'now' : i === twelve ? 'off' : i === th ? 'hit' : '', cut: i => i === twelve || i === th, more: [[fifteen, th, 'hot', 1.1]] }), m(12), { g: 1 });
    const N = bin([20, 12, 30, 5, 15, null, null, null, null, 13, 18]), out = inorder(N).map(i => N[i].v);
    add('done', `The 10 is gone, and the order is still right: **${out.join(', ')}**. 🎉`, tree(N, { rows: 5, cls: i => N[i].v === 12 ? 'hit' : '' }), m(10), { win: 1 });
    return out;
  }, expect: [5, 12, 13, 15, 18, 20, 30],
  quiz: [['Why does the heir never have a left child?', ['The heir is always a leaf of the tree', 'We walked left until there was none', 'Its left child was deleted first'], 1, 'If it had one, that child would be smaller and still larger than the deleted value. So it would be the heir.'],
    ['Could you take a node from the **left** part instead?', ['Yes, the largest one there', 'No, all of them are too small', 'Yes, but only if it’s a leaf'], 0, 'The value just before works as well as the one just after. LeetCode accepts both.']],
  practice: [[701, 'Insert into a Binary Search Tree', 'insert-into-a-binary-search-tree', 'Medium'], [669, 'Trim a Binary Search Tree', 'trim-a-binary-search-tree', 'Medium'], [1110, 'Delete Nodes And Return Forest', 'delete-nodes-and-return-forest', 'Medium'], [776, 'Split BST', 'split-bst', 'Medium', 1]],
},
{
  id: 'press-pause', emoji: '⏸️', name: 'Press pause', group: 'Search trees',
  signal: 'Read a tree one value at a time', lc: [173, 'Binary Search Tree Iterator', 'binary-search-tree-iterator', 'Medium'],
  idea: ['Recursion runs until it’s finished. You can’t stop it in the middle, hand out one value, and go on tomorrow. Or can you?',
    'Recursion is only a stack that Python hides from you. So **keep the stack yourself**. It holds the nodes you’ve passed on the way down but haven’t read yet. Between two calls, it just waits.',
    'One helper does all the work: **slide left** and push everything on the way. For the next value, pop the top, then slide left from its right child. Now you can walk through two trees at the same time, or stop after three values.'],
  up: 'Nothing. The stack replaces the calls.', down: 'Nothing.', why: 'The top is always the smallest value that hasn’t been read.', cost: 'O(1) per value on average, and O(height) space.',
  problem: 'Build an iterator that returns the values of a search tree in order. It must not store them all. Here: `[7, 3, 15, 1, 5, 9, 20]`.',
  trap: 'After popping a node, slide from its **right child**, not from the node itself. Otherwise you’ll read the left part again.',
  code: `class BSTIterator:
    def __init__(self, root):
        self.stack = []¤init
        self.slide(root)¤init

    def slide(self, node):
        while node:
            self.stack.append(node)¤slide
            node = node.left¤slide

    def next(self):
        node = self.stack.pop()¤next
        self.slide(node.right)¤slide
        return node.val¤next

    def hasNext(self):
        return len(self.stack) > 0¤more`, jump: 'Next value ⏭',
  run(add) {
    const T = bin([7, 3, 15, 1, 5, 9, 20]), st = [], out = [], read = new Set(); const slide = i => { const r = []; for (; i >= 0; i = T[i].l) { st.push(i); r.push(T[i].v); } return r; };
    const view = (op, n = -1) => `<div class="op">${op}</div>` + tree(T, { cls: i => i === n ? 'now' : read.has(i) ? 'dim' : st.includes(i) ? 'a' : '' }) + facts({ 'Read so far': out.join(' ') || '–' });
    const m = () => panel('🥞', 'The stack', st.length ? `<div class="chips">${st.map((i, k) => `<span class="chip ${k === st.length - 1 ? 'top' : ''}"><b>${T[i].v}</b></span>`).join('')}<em>← top</em></div>` : chips([], 'Empty'));
    slide(0); add('init', 'Slide left from the root, and push everything: 7, 3, 1. Then **wait**.', view('BSTIterator(root)'), m());
    while (st.length) {
      const i = st.pop(); read.add(i); out.push(T[i].v); add('next', `Pop the **${T[i].v}**. That’s the next value.`, view('next()', i), m(), { g: 1 });
      const s = slide(T[i].r); if (s.length) add('slide', `It has a right child. **Slide** from there: push ${s.join(', ')}.`, view('next()', i), m());
    }
    add('more', 'The stack is empty, so there’s nothing more to read. All seven came out **in order**, and never more than three were stored. 🎉', view('hasNext()'), m(), { win: 1 });
    return out;
  }, expect: [1, 3, 5, 7, 9, 15, 20],
  quiz: [['One call of `next()` can push many nodes. Why is it still O(1) on average?', ['Every node is pushed and popped only once', 'The tree is always balanced', 'The stack never has more than three nodes'], 0, '`n` calls share `n` pushes. That’s one per call.'],
    ['How do you check if two values in a search tree add up to `k`?', ['Build a second tree for the differences', 'Search the whole tree once for each of the pairs', 'Run one iterator forward and one backward'], 2, 'It’s two pointers on a sorted list. For the backward one, slide right instead of left.']],
  practice: [[230, 'Kth Smallest Element in a BST', 'kth-smallest-element-in-a-bst', 'Medium'], [1305, 'All Elements in Two Binary Search Trees', 'all-elements-in-two-binary-search-trees', 'Medium'], [653, 'Two Sum IV - Input is a BST', 'two-sum-iv-input-is-a-bst', 'Easy']],
},
{
  id: 'leave-a-thread', emoji: '🧶', name: 'Leave a thread to find back', group: 'Search trees',
  signal: 'Walk a tree with O(1) extra space', lc: [94, 'Binary Tree Inorder Traversal', 'binary-tree-inorder-traversal', 'Easy'],
  idea: ['The only reason for a stack is **finding the way back up**. When you go left, you need to return to this node later. What if the tree itself could remember that?',
    'It has room. Leaves and many other nodes have an unused right pointer. Before you go left, find the last node you’ll visit there: one step left, then right as far as it goes. **Tie a thread** from it back to where you are.',
    'Then go. When you’re done on the left, the thread brings you back. You notice that the thread is already there, so **cut it**, read the node, and go right. The tree looks as if nothing had happened. This is called Morris traversal.'],
  up: 'Nothing. No calls and no stack.', down: 'Nothing. The threads show the way.', why: 'The last node of the left part comes right before this one in the order.', cost: 'O(n) time, since every edge is walked a few times at most. O(1) space.',
  problem: 'Return the values in the order left, root, right. Here: `[4, 2, 6, 1, 3, 5, 7]`.',
  trap: 'When you search for the last node on the left, stop **at the thread** too: `back.right is not node`. Otherwise you’ll run in a circle.',
  code: `def inorderTraversal(root):
    answer, node = [], root¤init
    while node:
        if not node.left:
            answer.append(node.val)¤read
            node = node.right¤read
            continue
        back = node.left
        while back.right and back.right is not node:
            back = back.right
        if not back.right:
            back.right = node¤tie
            node = node.left¤tie
        else:
            back.right = None¤cut
            answer.append(node.val)¤cut
            node = node.right¤cut
    return answer¤done`, jump: 'Next thread ⏭',
  run(add) {
    const T = bin([4, 2, 6, 1, 3, 5, 7]), th = {}, out = []; const V = i => T[i].v;
    const view = (n, hot = -1, win) => tree(T, { cls: i => win ? 'hit' : i === n ? 'now' : out.includes(V(i)) ? 'dim' : '', more: Object.entries(th).map(([a, b]) => [+a, b, +a === hot ? 'thread hot' : 'thread', T[a].x < T[b].x ? .55 : -.55]) }) + facts({ 'Read so far': out.join(' ') || '–' });
    const m = () => panel('🧶', 'Threads in the tree', chips(Object.entries(th).map(([a, b]) => [V(a), `back to ${V(b)}`]), 'None'));
    let n = 0; add('init', 'No stack this time. We’ll use the free right pointers to find our way back.', view(0), m());
    while (n >= 0) {
      if (T[n].l < 0) { const v = V(n), to = n in th ? th[n] : T[n].r, back = n in th; out.push(v); add('read', `The ${v} has nothing on the left. **Read it**.${back ? ` Its right pointer is a thread, and it leads us back to the ${V(to)}.` : to >= 0 ? ' Go right.' : ''}`, view(n), m()); n = to; continue; }
      let b = T[n].l; while (T[b].r >= 0) b = T[b].r;
      if (!(b in th)) { th[b] = n; add('tie', `Before we go left from the ${V(n)}: the last node over there is the **${V(b)}**. Tie a thread from it back to the ${V(n)}.`, view(n, b), m(), { g: 1 }); n = T[n].l; }
      else { delete th[b]; out.push(V(n)); add('cut', `We’re back at the ${V(n)}, and the thread is still here. So the left part is done. **Cut it**, read the ${V(n)}, and go right.`, view(n), m(), { g: 1 }); n = T[n].r; }
    }
    add('done', `All read: **${out.join(', ')}**. Every thread is cut, and the tree is as it was. 🎉`, view(-1, -1, 1), m(), { win: 1 });
    return out;
  }, expect: [1, 2, 3, 4, 5, 6, 7],
  quiz: [['How does the code know if it comes to a node for the second time?', ['It counts the visits and stores them in every node', 'The thread to this node already exists', 'The value is already in the output'], 1, 'First visit: no thread, so tie one and go left. Second visit: there it is, so cut it.'],
    ['When should you **not** use this?', ['When several threads of a program read the tree', 'When the tree has far more than a hundred nodes', 'When the tree is a search tree'], 0, 'For a short time, the tree is changed. Anyone else reading it could run in circles.']],
  practice: [[144, 'Binary Tree Preorder Traversal', 'binary-tree-preorder-traversal', 'Easy'], [114, 'Flatten Binary Tree to Linked List', 'flatten-binary-tree-to-linked-list', 'Medium'], [145, 'Binary Tree Postorder Traversal', 'binary-tree-postorder-traversal', 'Easy']],
},
{
  id: 'let-the-limits-decide', emoji: '🚧', name: 'Let the limits decide', group: 'Search trees',
  signal: 'Build a search tree from one list', lc: [1008, 'Construct Binary Search Tree from Preorder Traversal', 'construct-binary-search-tree-from-preorder-traversal', 'Medium'],
  idea: ['The list says root, left, right. The first number is the root, that’s clear. But where does the left part end? You could search for the first larger number, every time, and that makes it O(n²).',
    'Instead, just start building and **give every call an upper limit**. The left part of 8 may only use numbers below 8. When the next number is larger, that call says “not mine” and returns nothing. The right part is up next, and it gets the limit from above.',
    'One shared position moves through the list. Every number is taken by the first call that’s allowed to have it. You never have to know in advance how long a part is.'],
  up: 'The finished subtree, or nothing.', down: 'The upper limit.', why: 'In this order, everything in the left part comes before anything larger.', cost: 'O(n) time, and O(height) space for the calls.',
  problem: 'Build the search tree that gives this list when you read root, left, right. Here: `[8, 5, 1, 7, 10, 12]`.',
  trap: 'The right part gets the limit of its **parent call**, not `inf`. The 7 is right of the 5, but it still has to stay below 8.',
  code: `def bstFromPreorder(preorder):
    index = 0¤init
    def build(limit):
        nonlocal index
        if index == len(preorder) or preorder[index] > limit:
            return None¤stop
        root = TreeNode(preorder[index])¤take
        index += 1¤take
        root.left = build(root.val)
        root.right = build(limit)
        return root
    return build(inf)¤done`, jump: 'Next number ⏭',
  run(add) {
    const P = [8, 5, 1, 7, 10, 12], T = bin([8, 5, 10, 1, 7, null, 12]), on = new Set(); let at = 0; const lim = x => x === Infinity ? '∞' : x;
    const view = (n = -1) => row(P, { label: 'The list', cls: i => i < at ? 'dim' : i === at ? 'now' : '' }) + tree(T, { rows: 3, cls: i => !on.has(i) ? 'none' : i === n ? 'now' : 'a' });
    const m = l => panel('🚧', 'This call', chips([['limit', l === undefined ? '–' : lim(l)], ['next number', P[at] ?? 'none']]));
    add('init', 'One finger on the list, starting at the 8.', view(), m());
    (function build(limit, p, side) {
      const where = p < 0 ? 'The root' : `${side === 'l' ? 'Left' : 'Right'} of the ${T[p].v}`, x = P[at];
      if (x === undefined || x > limit) { add('stop', x === undefined ? `${where}: the list is empty. **Nothing here.**` : `${where}, the limit is ${lim(limit)}. The ${x} is larger. **Not mine.**`, view(p), m(limit)); return; }
      const i = T.findIndex(t => t.v === x), pre = m(limit); at++; on.add(i); add('take', `${where}, the limit is ${lim(limit)}. The **${x}** is allowed, so take it.`, view(i), pre, { g: 1 });
      build(x, i, 'l'); build(limit, i, 'r');
    })(Infinity, -1);
    at = 6; add('done', 'Every number was looked at only a few times, and the tree is done. 🎉', tree(T, { rows: 3, cls: () => 'hit' }) , m(), { win: 1 });
    return T.map(t => t.v);
  }, expect: [8, 5, 10, 1, 7, 12],
  quiz: [['Why does no call need a **lower** limit?', ['Smaller numbers are always taken before, further left', 'The list never has any numbers that are below zero', 'The code checks for it later'], 0, 'When a right part starts, everything smaller than its parent has already been used.'],
    ['Which list is enough to rebuild **any** binary tree, not just a search tree?', ['Root, left, right', 'Left, root, right', 'Neither of them alone'], 2, 'You’d need two orders, or marks for the empty places. A search tree carries that information in its values.']],
  practice: [[449, 'Serialize and Deserialize BST', 'serialize-and-deserialize-bst', 'Medium'], [105, 'Construct Binary Tree from Preorder and Inorder Traversal', 'construct-binary-tree-from-preorder-and-inorder-traversal', 'Medium'], [255, 'Verify Preorder Sequence in Binary Search Tree', 'verify-preorder-sequence-in-binary-search-tree', 'Medium', 1]],
},
// ------------------------------------------------------------------ trees as text
{
  id: 'name-every-subtree', emoji: '🏷️', name: 'Give every subtree a name', group: 'Trees as text',
  signal: 'Find equal subtrees', lc: [652, 'Find Duplicate Subtrees', 'find-duplicate-subtrees', 'Medium'],
  idea: ['Comparing every subtree with every other one takes forever. It would be easy if each subtree had a **name**, and equal subtrees had the same one. Then you’d just count names in a map.',
    'So build the names from the bottom up. A subtree is described completely by three things: its **value, the name of its left part, and the name of its right part**.',
    'You could write that out as text, but the texts get longer and longer. Better: whenever a new description shows up, give it the **next free number**. Then every name is short, and so is every description.'],
  up: 'The name of this subtree, a small number.', down: 'Nothing.', why: 'Same value and same names on both sides means exactly the same subtree.', cost: 'O(n) time and space.',
  problem: 'Find all kinds of subtrees that appear more than once, and return one of each. Here: `[1, 2, 3, 4, null, 2, 4, null, null, 4]`.',
  trap: 'Add a kind when you see it for the **second** time, not every time after the first. A third copy must not be added again.',
  code: `def findDuplicateSubtrees(root):
    ids, count, twins = {}, Counter(), []¤init
    def name(node):
        if not node:
            return 0
        key = node.val, name(node.left), name(node.right)
        if key not in ids:¤new
            ids[key] = len(ids) + 1¤new
        my_id = ids[key]
        count[my_id] += 1¤old
        if count[my_id] == 2:¤twin
            twins.append(node)¤twin
        return my_id
    name(root)
    return twins¤done`, jump: 'Next node ⏭',
  run(add) {
    const T = bin([1, 2, 3, 4, null, 2, 4, null, null, 4]), ids = {}, cnt = {}, me = {}, out = [];
    const view = (n, same = []) => tree(T, { cls: i => i === n ? 'now' : same.includes(i) ? 'hit' : i in me ? 'a' : '', sub: i => i in me ? `#${me[i]}` : '' });
    const m = h => panel('🏷️', 'Value, left name, right name → name', chips(Object.entries(ids).map(([k, v]) => [k, '#' + v, v === h ? 'put' : ''])));
    add('init', 'We start at the leaves. An empty place has the name **0**.', view(-1), m());
    for (const i of postorder(T)) {
      const k = `${T[i].v}, ${me[T[i].l] || 0}, ${me[T[i].r] || 0}`, isNew = !(k in ids); if (isNew) ids[k] = Object.keys(ids).length + 1; const x = ids[k]; cnt[x] = (cnt[x] || 0) + 1; const same = Object.keys(me).filter(j => me[j] === x).map(Number); me[i] = x; if (cnt[x] === 2) out.push(i);
      add(isNew ? 'new' : cnt[x] === 2 ? 'twin' : 'old', isNew ? `The description (${k}) is new. It gets the name **#${x}**.` : cnt[x] === 2 ? `The description (${k}) is known: it’s **#${x}**. We see it for the **second time**, so add it to the answer.` : `Another **#${x}**, for the third time. It’s already in the answer.`, view(i, same), m(x), { g: 1 });
    }
    const kinds = out.map(i => under(T, i).map(j => T[j].v).join(' → ')); add('done', `Two kinds appear more than once: **${kinds.join('** and **')}**. 🎉`, view(-1, T.map((_, i) => i).filter(i => cnt[me[i]] > 1)), m(), { win: 1 });
    return out.map(i => T[i].v);
  }, expect: [4, 2],
  quiz: [['Why not use the **sum** of a subtree as its name?', ['Sums can get too large', 'It would have to be calculated twice for each node', 'Different subtrees can have the same sum'], 2, 'A name must be the same only if the subtrees are the same. Value plus both names guarantees that.'],
    ['With text instead of numbers, how slow can it get in a tree that’s one long branch?', ['O(n log n)', 'O(n²)', 'O(n)'], 1, 'The texts have 1, 2, 3, … parts, and copying them all adds up. Small numbers avoid that.']],
  practice: [[572, 'Subtree of Another Tree', 'subtree-of-another-tree', 'Easy'], [1948, 'Delete Duplicate Folders in System', 'delete-duplicate-folders-in-system', 'Hard'], [297, 'Serialize and Deserialize Binary Tree', 'serialize-and-deserialize-binary-tree', 'Hard']],
},
{
  id: 'count-the-open-places', emoji: '🪑', name: 'Count the open places', group: 'Trees as text',
  signal: 'Is this text a real tree?', lc: [331, 'Verify Preorder Serialization of a Binary Tree', 'verify-preorder-serialization-of-a-binary-tree', 'Medium'],
  idea: ['You could rebuild the tree from the text and see if it works out. But you don’t need the tree. You only need to know **how many places are still open**.',
    'At the start, there’s one: the place for the root. Every entry **fills one** place. A real node also **opens two** new ones, for its children. A `#` opens none.',
    'If the places run out while there’s still text, it’s wrong. If places are left at the end, it’s wrong too. It must come out at exactly 0, right at the end. That’s the same idea as counting open brackets.'],
  up: 'Nothing. It’s one loop over the text.', down: 'Nothing. One number replaces the tree.', why: 'Each entry needs a place, and only real nodes make new ones.', cost: 'O(n) time. The idea needs just one number, and only `split` makes a list.',
  problem: 'The text lists a tree as root, left, right, with a `#` for every empty place. Is it valid? Here: `"9,3,#,#,2,#,6,#,#"`.',
  trap: 'Check for 0 **before** each entry, not only at the end. In `"1,#,#,1"`, the tree is already finished, and then more text follows.',
  code: `def isValidSerialization(preorder):
    places = 1¤init
    for value in preorder.split(","):
        if places == 0:
            return False
        places -= 1¤empty
        if value != "#":¤node
            places += 2¤node
    return places == 0¤done`, jump: 'Next entry ⏭',
  run(add) {
    const S = '9,3,#,#,2,#,6,#,#'.split(','), T = bin([9, 3, 2, '#', '#', '#', 6, null, null, null, null, null, null, '#', '#']); const O = []; (function pre(i) { if (i < 0) return; O.push(i); pre(T[i].l); pre(T[i].r); })(0); let p = 1, k = 0;
    const view = (n = -1) => row(S, { cls: i => i === n ? 'now' : i < k ? 'dim' : '' }) + tree(T, { cls: i => { const at = O.indexOf(i); return at < k ? i === O[n] ? 'now' : T[i].v === '#' ? 'dim' : 'a' : i === 0 || O.indexOf(T[i].p) < k ? 'ghost' : 'none'; }, text: i => O.indexOf(i) < k ? T[i].v : '' });
    const m = () => panel('🪑', 'Open places', chips([['places', p]]));
    add('init', 'One open place: the one for the root (dashed).', view(), m());
    S.forEach((x, i) => { const was = p; k = i + 1; p += x === '#' ? -1 : 1; add(x === '#' ? 'empty' : 'node', x === '#' ? `An empty place. It fills one and opens none: ${was} − 1 = **${p}**.` : `The **${x}** fills one place and opens two: ${was} − 1 + 2 = **${p}**.`, view(i), m(), { g: 1 }); });
    add('done', 'The text is over, and exactly **0** places are open. It’s a real tree. 🎉', view() + facts({ 'Open places': p }), m(), { win: 1 });
    return p === 0;
  }, expect: true,
  quiz: [['The text is `"1,#"`. How many places are open at the end?', ['0', '1', '2'], 1, '1 − 1 + 2 = 2, then 2 − 1 = 1. The right child is missing, so it’s not valid.'],
    ['A tree has 7 real nodes. How many `#` does its text have?', ['8', '7', '14'], 0, 'Every real node adds one place net, and it starts with one. So there’s always one more `#` than nodes.']],
  practice: [[1028, 'Recover a Tree From Preorder Traversal', 'recover-a-tree-from-preorder-traversal', 'Hard'], [606, 'Construct String from Binary Tree', 'construct-string-from-binary-tree', 'Medium'], [536, 'Construct Binary Tree from String', 'construct-binary-tree-from-string', 'Medium', 1]],
},
];

// The NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[226, 'Invert Binary Tree', 'invert-binary-tree', 'Easy'], 'Swap the two children, then do the same in both.'],
  [[104, 'Maximum Depth of Binary Tree', 'maximum-depth-of-binary-tree', 'Easy'], 'One more than the deeper of the two sides.'],
  [[543, 'Diameter of Binary Tree', 'diameter-of-binary-tree', 'Easy'], 'Return the longer arm, but measure both arms together at every node.'],
  [[110, 'Balanced Binary Tree', 'balanced-binary-tree', 'Easy'], 'Return the height, and write down outside if two sides differ by more than 1.'],
  [[100, 'Same Tree', 'same-tree', 'Easy'], 'Walk through both at once. Both empty is fine, one empty is not.'],
  [[572, 'Subtree of Another Tree', 'subtree-of-another-tree', 'Easy'], 'Ask “same tree?” at every node.'],
  [[235, 'Lowest Common Ancestor of a Binary Search Tree', 'lowest-common-ancestor-of-a-binary-search-tree', 'Medium'], 'Go down until the two values part ways.'],
  [[102, 'Binary Tree Level Order Traversal', 'binary-tree-level-order-traversal', 'Medium'], 'A queue, emptied one whole level at a time.'],
  [[199, 'Binary Tree Right Side View', 'binary-tree-right-side-view', 'Medium'], 'Level by level, and keep the last node of each.'],
  [[1448, 'Count Good Nodes in Binary Tree', 'count-good-nodes-in-binary-tree', 'Medium'], 'Carry the largest value so far on the way down.'],
  [[98, 'Validate Binary Search Tree', 'validate-binary-search-tree', 'Medium'], 'Pass down a lower and an upper limit.'],
  [[230, 'Kth Smallest Element in a BST', 'kth-smallest-element-in-a-bst', 'Medium'], 'Read left, root, right, and stop at number k.'],
  [[105, 'Construct Binary Tree from Preorder and Inorder Traversal', 'construct-binary-tree-from-preorder-and-inorder-traversal', 'Medium'], 'The first list gives the root, and the second one splits left from right.'],
  [[124, 'Binary Tree Maximum Path Sum', 'binary-tree-maximum-path-sum', 'Hard'], 'Return one arm, score both, and drop arms that are negative.'],
  [[297, 'Serialize and Deserialize Binary Tree', 'serialize-and-deserialize-binary-tree', 'Hard'], 'Write root, left, right, with a mark for every empty place.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
