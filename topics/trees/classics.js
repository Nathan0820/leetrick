// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
226: { under: 'walk-in-all-directions', emoji: '🪞', test: 'invertTree([4, 2, 7, 1, 3, 6, 9])', cost: 'O(n) time, and O(h) memory for the height h.',
  ask: 'Mirror a binary tree: left becomes right, everywhere.',
  idea: ['A tree is a node with two **smaller trees**. So if someone mirrors the two small ones for you, you only have to swap them.', 'And who mirrors the small ones? The same function. Each node swaps its two children, and tells them to do the same. An empty tree is already mirrored.'],
  code: `def invertTree(root):
    if root:
        root.left, root.right = root.right, root.left¤go!
        invertTree(root.left)¤go
        invertTree(root.right)¤go
    return root¤done`,
  run(s) { const S = [[4, 2, 7, 1, 3, 6, 9], [4, 7, 2, 6, 9, 1, 3], [4, 7, 2, 9, 6, 1, 3], [4, 7, 2, 9, 6, 3, 1]], d = (k, is) => tree(S[k]).draw({ is }); s('go', 'This is the tree. We begin at the top.', d(0, { now: 0 })); s('go', 'The **4** swaps its two children. Their whole branches come along.', d(1, { now: 0, a: [1, 2] })); s('go', 'The **7** swaps, too.', d(2, { now: 1, a: [3, 4] })); s('go', 'And so does the **2**.', d(3, { now: 2, a: [5, 6] })); s('done', 'The leaves have nothing to swap. The tree is mirrored. 🎉', d(3, { hit: () => 1 })); return S[3]; } },
104: { under: 'return-two-answers', emoji: '📏', test: 'maxDepth([3, 9, 20, null, null, 15, 7])', cost: 'O(n) time, and O(h) memory for the height h.',
  ask: 'How many floors does the tree have?',
  idea: ['Ask the two children: “how deep are you?” Then your own depth is **one more than the deeper one**. An empty tree has the depth 0.', 'That’s all! You don’t have to follow the paths in your head. Trust that the children give you the right answer. Most tree problems have this form: ask both sides, put it together, pass it up.'],
  code: `def maxDepth(root):
    if not root:
        return 0
    left = maxDepth(root.left)¤go
    right = maxDepth(root.right)¤go
    return 1 + max(left, right)¤go!`,
  run(s) { const T = tree([3, 9, 20, null, null, 15, 7]), D = {}; s('go', 'The leaves can answer first. So we look at the tree from the bottom up.', T.draw({ sub: D })); const go = i => { if (i < 0) return 0; const l = go(T.n[i].l), r = go(T.n[i].r); D[i] = 1 + Math.max(l, r); s('go', l + r ? `**${T.n[i].v}** hears ${l} from the left, and ${r} from the right. So 1 + ${Math.max(l, r)} = **${D[i]}**.${i ? '' : ' 🎉'}` : `**${T.n[i].v}** is a leaf. Both sides say 0, so the answer is **1**.`, T.draw({ is: { now: i, a: j => D[j] }, sub: { ...D } })); return D[i]; }; return go(0); } },
543: { under: 'return-two-answers', emoji: '🌉', test: 'diameterOfBinaryTree([1, 2, 3, 4, 5, null, null, 6])', cost: 'O(n) time, and O(h) memory.',
  ask: 'How long is the longest path between any two nodes? It counts the lines, and doesn’t have to go through the root.',
  idea: ['Every path has a highest point, where it turns around. At that node, its length is **left arm + right arm**. So measure that at each node, and keep the best one.', 'But you must pass up something else: the parent can only use **one** of the two arms. So you return the longer arm, plus 1. Two different things: one that you score, and one that you return.'],
  code: `def diameterOfBinaryTree(root):
    best = 0¤init
    def arm(node):
        nonlocal best
        if not node:
            return 0
        left, right = arm(node.left), arm(node.right)¤go
        best = max(best, left + right)  # score both¤go!
        return 1 + max(left, right)     # return one¤go
    arm(root)
    return best¤done`,
  run(s) { const T = tree([1, 2, 3, 4, 5, null, null, 6]), D = {}; let best = 0, at; s('init', 'Each node will tell its parent how long its longer arm is.', T.draw({ sub: D }), facts({ Best: 0 })); const go = i => { if (i < 0) return 0; const l = go(T.n[i].l), r = go(T.n[i].r); D[i] = 1 + Math.max(l, r); if (l + r > best) { best = l + r; at = i; } s('go', `**${T.n[i].v}**: the arms are ${l} and ${r}, so the path through here has ${l + r}. It returns 1 + ${Math.max(l, r)} = **${D[i]}**.`, T.draw({ is: { now: i, a: j => D[j] }, sub: { ...D } }), facts({ Best: best })); return D[i]; }; go(0); s('done', `The longest path is 6 → 4 → 2 → 1 → 3, with **${best}** lines. 🎉`, T.draw({ is: { hit: [5, 3, 1, 0, 2] }, line: i => [5, 3, 1, 2].includes(i) ? 'hot' : '' })); return best; } },
110: { under: 'return-two-answers', emoji: '⚖️', test: 'isBalanced([1, 2, 2, 3, null, null, null, 4])', cost: 'O(n) time, and O(h) memory.',
  ask: 'Is the tree balanced? That means: at every node, the heights of the two sides differ by at most 1.',
  idea: ['If you measure the height again at each node, you visit the lower nodes many times. But one walk **from the bottom up** is enough: each node gets the heights of its children anyway.', 'There are two different answers here. What a node **returns** is its height, because its parent needs that. What you **want to know** is whether something is out of balance, so that goes into a variable outside of the walk: `balanced`.'],
  trap: 'In a class, don’t call the variable `self.isBalanced` if the method has the same name. It works once, but then `True` or `False` has taken the place of the method, and a second call on the same object crashes.',
  code: `def isBalanced(root):
    balanced = True¤init
    def dfs(node):
        nonlocal balanced
        if not node:
            return 0
        leftHeight = dfs(node.left)¤go
        rightHeight = dfs(node.right)¤go
        if abs(leftHeight - rightHeight) > 1:¤go!
            balanced = False¤bad
        return 1 + max(leftHeight, rightHeight)¤go
    dfs(root)
    return balanced¤done`,
  run(s) { const T = tree([1, 2, 2, 3, null, null, null, 4]), D = {}, B = {}; let ok = 'True'; const v = is => [T.draw({ is: { bad: j => B[j], a: j => D[j], ...is }, sub: { ...D } }), facts({ balanced: ok })]; s('init', 'So far, nothing is wrong. We measure from the bottom up.', ...v()); const go = i => { if (i < 0) return 0; const l = go(T.n[i].l), r = go(T.n[i].r), d = Math.abs(l - r), first = ok === 'True'; D[i] = 1 + Math.max(l, r); if (d > 1) { B[i] = 1; ok = 'False'; } s(d > 1 ? 'bad' : 'go', d > 1 ? `**${T.n[i].v}** hears ${l} and ${r}. That’s a difference of ${d}, so \`balanced\` ${first ? 'becomes' : 'stays'} **False**. It still returns its height, ${D[i]}.` : `**${T.n[i].v}** hears ${l} and ${r}. That’s fine, so it returns its height, ${D[i]}.`, ...v(d > 1 ? {} : { now: i })); return D[i]; }; go(0); s('done', '`balanced` is False, so the tree **isn’t balanced**. 🎉', ...v()); return false; } },
100: { under: 'name-every-subtree', emoji: '👯', test: 'isSameTree([1, 2, 3], [1, 2, 4])', cost: 'O(n) time, and O(h) memory.',
  ask: 'Do two trees have the same shape and the same values?',
  idea: ['Walk through **both trees at once**, always at the same place. Three questions are enough: are both empty? Then that’s fine. Is only one empty? Then they’re different.', 'Otherwise, compare the two values, and let the function check the left sides and the right sides. As soon as something differs, `and` stops everything.'],
  code: `def isSameTree(p, q):
    if not p and not q:
        return True
    if not p or not q:
        return False
    return (p.val == q.val¤go!
            and isSameTree(p.left, q.left)¤go
            and isSameTree(p.right, q.right))¤go`,
  run(s) { const A = tree([1, 2, 3]), B = tree([1, 2, 4]), v = (i, c, d = []) => [A.draw({ label: 'First tree', is: { [c]: i, hit: d } }), B.draw({ label: 'Second tree', is: { [c]: i, hit: d } })]; s('go', 'We stand at the root of both trees at the same time.', ...v(0, 'a')); s('go', '**1** and **1**: the same. Go on to the left sides.', ...v(0, 'hit')); s('go', '**2** and **2**: the same. Below them, both are empty, and that’s fine.', ...v(1, 'hit', [0])); s('go', '**3** and **4**: different! So the trees aren’t the same. 🎉', ...v(2, 'bad', [0, 1])); return false; } },
572: { under: 'name-every-subtree', emoji: '🔍', test: 'isSubtree([3, 4, 5, 1, 2], [4, 1, 2])', cost: 'O(m · n) in the worst case, but usually much faster.',
  ask: 'Is the second tree hidden somewhere inside the first one, as a node with **everything** below it?',
  idea: ['You already have a tool that compares two trees: “Same Tree”. So go to **each node** of the large tree, and ask: is the tree from here down the same as the small one?', 'Most of the time, the first comparison already says no, so that’s quick. And small tools that you can put together make hard problems easy.'],
  code: `def isSubtree(root, sub):
    def same(p, q):
        if not p or not q:
            return p is q
        return (p.val == q.val¤same
                and same(p.left, q.left)¤same
                and same(p.right, q.right))¤same
    if not root:
        return False
    return (same(root, sub)¤go!
            or isSubtree(root.left, sub)¤go
            or isSubtree(root.right, sub))¤go`,
  run(s) { const A = tree([3, 4, 5, 1, 2]), B = tree([4, 1, 2]), v = (a, b) => [A.draw({ label: 'The large tree', is: a }), B.draw({ label: 'What we’re looking for', is: b })]; s('go', 'We ask at each node, beginning at the root.', ...v({ now: 0 }, {})); s('same', '**3** and **4** are different. So it isn’t here.', ...v({ bad: 0 }, { bad: 0 })); s('go', 'Go on to the left: the **4**.', ...v({ now: 1 }, { now: 0 })); s('same', '4 and 4 are the same. So compare the children.', ...v({ hit: 1, now: 3 }, { hit: 0, now: 1 })); s('same', 'The 1 fits, and the 2 fits. Below them, both are empty. **Found!** 🎉', ...v({ hit: [1, 3, 4] }, { hit: () => 1 })); return true; } },
235: { under: 'who-hears-both', emoji: '🔱', fig: 'A search tree. We’re looking for the 3 and the 5', test: 'lowestCommonAncestor([6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 3, 5)', cost: 'O(h) time and O(1) memory.',
  ask: 'In a binary **search** tree, find the lowest node that has both p and q below it. A node may also be its own ancestor.',
  idea: ['In a search tree, smaller numbers are on the left, and larger ones on the right. So you know where p and q are, without searching for them.', 'Are both smaller than the node? Go left. Are both larger? Go right. As soon as they **part ways**, or one of them is the node itself, you’re standing on the answer.'],
  code: `def lowestCommonAncestor(root, p, q):
    node = root¤init
    while True:
        if p.val < node.val and q.val < node.val:¤left
            node = node.left¤left
        elif p.val > node.val and q.val > node.val:¤right
            node = node.right¤right
        else:
            return node  # here they part ways¤hit!`,
  run(s) {
    const T = tree([6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]), v = is => T.draw({ is: { ...is, a: [7, 8] } });
    s('init', 'p is the 3, and q is the 5 (blue). We begin at the root.', v({ now: 0 })); s('left', 'Both are smaller than **6**, so go left, to the 2. The whole right side is out.', v({ now: 1, dim: [0, 2, 5, 6] })); s('right', 'Both are larger than **2**, so go right, to the 4.', v({ now: 4, dim: [0, 1, 2, 3, 5, 6] }));
    s('hit', 'At the **4**, 3 is smaller, and 5 is larger. Here they **part ways**, so 4 is the answer. 🎉', v({ hit: 4, dim: [0, 1, 2, 3, 5, 6] })); return 4; } },
102: { under: 'number-the-seats', emoji: '🏢', test: 'levelOrder([3, 9, 20, null, null, 15, 7])', cost: 'O(n) time and O(n) memory.',
  ask: 'Return the values floor by floor, each floor from left to right.',
  idea: ['Going down along the branches doesn’t help here. You need a **queue**: whoever is found first is handled first. That way, the floors come one after the other.', 'And how do you know where a floor ends? When you begin with a floor, the queue has **exactly this floor** in it. So take out as many nodes as there are now. Their children are the next floor.'],
  code: `def levelOrder(root):
    floors, queue = [], deque([root] if root else [])¤init
    while queue:
        floor = []
        for _ in range(len(queue)):  # just this floor¤go!
            node = queue.popleft()¤go
            floor.append(node.val)¤go
            if node.left:¤go
                queue.append(node.left)¤go
            if node.right:¤go
                queue.append(node.right)¤go
        floors.append(floor)¤go
    return floors¤done`,
  run(s) { const T = tree([3, 9, 20, null, null, 15, 7]), O = []; let q = [0]; const v = is => [T.draw({ is }), chips('Queue', q.map(i => T.n[i].v)), chips('Floors', O.map(f => f.join(' ')), { none: 'None yet' })]; s('init', 'Only the root is in the queue.', ...v({ now: 0 })); while (q.length) { const f = q; q = f.flatMap(i => [T.n[i].l, T.n[i].r].filter(j => j >= 0)); O.push(f.map(i => T.n[i].v)); s('go', `There ${f.length > 1 ? `were ${f.length} nodes` : 'was 1 node'} in the queue: **${list(O.at(-1))}**. ${q.length ? `Their children are the next floor.` : 'They have no children.'}`, ...v({ hit: f, a: q })); } s('done', 'The queue is empty. 🎉', ...v({})); return O; } },
199: { under: 'number-the-seats', emoji: '👉', test: 'rightSideView([1, 2, 3, null, 5, null, 4, 6])', cost: 'O(n) time and O(n) memory.',
  ask: 'You stand on the right side of the tree. Which nodes can you see, from top to bottom?',
  idea: ['On each floor, you see exactly one node: the **last one**. It hides all the others.', 'So walk floor by floor with a queue, and write down the last value of each floor. Careful, it’s not enough to always go right: if the right side is shorter, you see nodes **from the left side** below it.'],
  code: `def rightSideView(root):
    view, queue = [], deque([root] if root else [])¤init
    while queue:
        view.append(queue[-1].val)  # the last one¤go!
        for _ in range(len(queue)):¤go
            node = queue.popleft()¤go
            if node.left:¤go
                queue.append(node.left)¤go
            if node.right:¤go
                queue.append(node.right)¤go
    return view¤done`,
  run(s) { const T = tree([1, 2, 3, null, 5, null, 4, 6]), O = [], S = []; let q = [0]; const v = is => [T.draw({ is }), chips('What we see', O, { none: 'Nothing yet' })]; s('init', 'We look from the right.', ...v({})); while (q.length) { S.push(q.at(-1)); O.push(T.n[q.at(-1)].v); s('go', `This floor has ${list(q.map(i => T.n[i].v))}. We see the last one: **${O.at(-1)}**.${O.at(-1) === 6 ? ' It’s on the left side, but nobody hides it.' : ''}`, ...v({ now: q.at(-1), a: q, hit: S.slice(0, -1) })); q = q.flatMap(i => [T.n[i].l, T.n[i].r].filter(j => j >= 0)); } s('done', 'One node per floor. 🎉', ...v({ hit: S })); return O; } },
1448: { under: 'pass-it-down', emoji: '👑', test: 'goodNodes([3, 1, 4, 3, null, 1, 5])', cost: 'O(n) time, and O(h) memory.',
  ask: 'A node is good if no node on the way from the root to it is **larger**. How many good nodes are there?',
  idea: ['A node doesn’t need to know its whole way. It only needs the **largest value** on it. So pass this one number down.', 'If the node is at least as large, it’s good. For its children, the largest value is then the larger one of both. Here, the information flows **from top to bottom**, and the counts come back up.'],
  code: `def goodNodes(root):
    def count_good(node, largest):
        if not node:
            return 0
        good = node.val >= largest¤go!
        largest = max(largest, node.val)¤go
        return (good + count_good(node.left, largest)¤go
                + count_good(node.right, largest))¤go
    return count_good(root, root.val)¤done`,
  run(s) { const T = tree([3, 1, 4, 3, null, 1, 5]), G = [], B = []; s('go', 'We walk down, and always carry the largest value so far.', T.draw(), facts({ Good: 0 })); const go = (i, m) => { if (i < 0) return; const x = T.n[i].v, g = x >= m; (g ? G : B).push(i); s('go', `**${x}**: the largest value so far is ${m}. ${g ? 'It’s at least as large, so it’s **good**.' : 'It’s smaller, so it isn’t good.'}`, T.draw({ is: { now: i, hit: G, bad: B } }), facts({ Largest: Math.max(m, x), Good: G.length })); go(T.n[i].l, Math.max(m, x)); go(T.n[i].r, Math.max(m, x)); }; go(0, 3); s('done', `There are **${G.length}** good nodes. 🎉`, T.draw({ is: { hit: G } })); return G.length; } },
98: { under: 'let-the-limits-decide', emoji: '🚧', test: 'isValidBST([5, 2, 8, null, null, 4, 9])', cost: 'O(n) time, and O(h) memory.',
  ask: 'Is this a valid search tree? Everything on the left must be smaller, and everything on the right must be larger.',
  idea: ['It’s tempting to compare each node only with its two children. But that’s not enough: a node must also fit its **grandparents**.', 'So pass two **limits** down. If you go left, the node becomes the new upper limit. If you go right, it becomes the new lower limit. Every node must lie strictly between its limits.'],
  code: `def isValidBST(root):
    def is_valid(node, low, high):
        if not node:
            return True
        if not low < node.val < high:¤go!
            return False¤go
        return (is_valid(node.left, low, node.val)¤go
                and is_valid(node.right, node.val, high))¤go
    return is_valid(root, -inf, inf)¤init`,
  run(s) { const T = tree([5, 2, 8, null, null, 4, 9]), S = {}, L = x => x === -Infinity ? '−∞' : x === Infinity ? '∞' : x, H = []; s('init', 'The root may be anything, so its limits are −∞ and ∞.', T.draw({ sub: S })); const go = (i, a, b) => { if (i < 0) return true; const x = T.n[i].v, ok = a < x && x < b; S[i] = `${L(a)}…${L(b)}`; s('go', ok ? `**${x}** must be between ${L(a)} and ${L(b)}. It is.` : `**${x}** must be between ${L(a)} and ${L(b)}. **It isn’t!** It fits the 8, but it’s on the right side of the 5. Not valid. 🎉`, T.draw({ is: { [ok ? 'now' : 'bad']: i, hit: H }, sub: { ...S } })); H.push(i); return ok && go(T.n[i].l, a, x) && go(T.n[i].r, x, b); }; return go(0, -Infinity, Infinity); } },
230: { under: 'press-pause', emoji: '🔢', test: 'kthSmallest([5, 3, 6, 2, 4, null, null, 1], 3)', cost: 'O(h + k) time, and O(h) memory.',
  ask: 'What’s the k-th smallest value in a search tree?',
  idea: ['If you read a search tree in the order **left, node, right**, the values come out sorted. So you only have to count to k.', 'With your own stack, you can stop as soon as you’re there. Go left as far as possible, and push everything on the way. Then pop one: that’s the **next smallest**. After that, look into its right side.'],
  code: `def kthSmallest(root, k):
    stack, node = [], root¤init
    while True:
        while node:  # as far left as possible¤left
            stack.append(node)¤left
            node = node.left¤left
        node = stack.pop()  # the next smallest¤pop!
        k -= 1¤pop
        if k == 0:¤hit
            return node.val¤hit
        node = node.right¤pop`,
  run(s) { const T = tree([5, 3, 6, 2, 4, null, null, 1]), S = [], D = []; let i = 0, k = 3; const v = is => [T.draw({ is: { ...is, hit: D, a: S } }), chips('Stack, the top is on the right', S.map(j => T.n[j].v)), facts({ 'Still to count': k })]; s('init', 'We’re looking for the **3rd** smallest value.', ...v({ now: 0 })); for (;;) { if (i >= 0) { while (i >= 0) { S.push(i); i = T.n[i].l; } s('left', 'Go left as far as possible, and push everything on the way.', ...v({})); } i = S.pop(); k--; if (!k) { s('hit', `The next one is **${T.n[i].v}**, and that’s number 3. 🎉`, ...v({ now: i })); return T.n[i].v; } s('pop', `The next smallest one is **${T.n[i].v}**. It has nothing on the right.`, ...v({ now: i })); D.push(i); i = T.n[i].r; } } },
105: { under: 'spot-the-dips', emoji: '🏗️', test: 'buildTree([3, 9, 20, 15, 7], [9, 3, 15, 20, 7])', cost: 'O(n) time, with a dictionary for the positions.',
  ask: 'You know two walks through the same tree: preorder (node, left, right) and inorder (left, node, right). Build the tree.',
  idea: ['The first value of preorder is always **the root**. Find it in inorder: everything left of it belongs to the left side, and everything right of it to the right side.', 'Now you have the same task twice, only smaller. And in preorder, you just read on: the next value is the root of the **left** side, and when that one is finished, the root of the right side comes.'],
  code: `def buildTree(preorder, inorder):
    index_of = {value: i for i, value in enumerate(inorder)}¤init
    roots = iter(preorder)¤init
    def build(low, high):  # a part of inorder
        if low > high:
            return None
        node = TreeNode(next(roots))¤go
        mid = index_of[node.val]¤go!
        node.left = build(low, mid - 1)¤go
        node.right = build(mid + 1, high)¤go
        return node¤go
    return build(0, len(inorder) - 1)¤done`,
  run(s) { const P = [3, 9, 20, 15, 7], I = [9, 3, 15, 20, 7], T = tree([3, 9, 20, null, null, 15, 7]), D = []; let p = 0; const v = (a, b, m) => [row(P, { label: 'Preorder: the roots, one after the other', is: { now: p, dim: i => i < p } }), row(I, { label: 'Inorder: left | root | right', is: { now: m, a: i => i >= a && i < m, nb: i => i > m && i <= b, dim: () => m !== undefined } }), T.draw({ label: 'The tree', is: { now: i => T.n[i].v === (m === undefined ? null : I[m]), none: i => !D.includes(T.n[i].v) } })]; p = -1; s('init', 'We read the roots from preorder, and look them up in inorder.', ...v()); const go = (a, b) => { if (a > b) return; const x = P[++p], m = I.indexOf(x); D.push(x); s('go', `The next root is **${x}**. ${a === b ? 'It’s the only one in this part, so it’s a leaf.' : `Left of it ${m - a > 1 ? 'are' : 'is'} ${list(I.slice(a, m))}, and right of it ${b - m > 1 ? 'are' : 'is'} ${list(I.slice(m + 1, b + 1))}.`}`, ...v(a, b, m)); go(a, m - 1); go(m + 1, b); }; go(0, 4); p = 5; s('done', 'The tree is complete. 🎉', ...v()); return [3, 9, 20, null, null, 15, 7]; } },
124: { under: 'return-two-answers', emoji: '💎', test: 'maxPathSum([-10, 9, 20, null, null, 15, 7])', cost: 'O(n) time, and O(h) memory.',
  ask: 'Find the path with the largest sum. It may begin and end anywhere, but it can’t use a node twice. Values can be negative.',
  idea: ['It’s the same as with the diameter: each path has a highest node, where it turns around. There, it’s worth **node + left arm + right arm**. Score that, but return only the better arm.', 'What’s new: an arm can be **negative**. Then it’s better to leave it out. So cut each arm off at 0.'],
  code: `def maxPathSum(root):
    best = -inf¤init
    def arm(node):
        nonlocal best
        if not node:
            return 0
        left = max(0, arm(node.left))¤go!
        right = max(0, arm(node.right))¤go
        best = max(best, node.val + left + right)¤go
        return node.val + max(left, right)¤go
    arm(root)
    return best¤done`,
  run(s) { const T = tree([-10, 9, 20, null, null, 15, 7]), D = {}; let best = -Infinity; const F = () => facts({ Best: best === -Infinity ? '–' : best }); s('init', 'Each node will tell its parent how much its better arm is worth.', T.draw({ sub: D }), F()); const go = i => { if (i < 0) return 0; const l = Math.max(0, go(T.n[i].l)), r = Math.max(0, go(T.n[i].r)), x = T.n[i].v; best = Math.max(best, x + l + r); D[i] = x + Math.max(l, r); s('go', `**${num(x)}**: with both arms, that’s ${num(x)} + ${l} + ${r} = ${x + l + r}. It returns ${num(x)} + ${Math.max(l, r)} = **${D[i]}**.`, T.draw({ is: { now: i, a: j => D[j] !== undefined }, sub: { ...D } }), F()); return D[i]; }; go(0); s('done', `The best path is 15 → 20 → 7, with **${best}**. The −10 stays out. 🎉`, T.draw({ is: { hit: [2, 3, 4] }, line: i => i > 2 ? 'hot' : '' })); return best; } },
297: { under: 'compare-the-slopes', emoji: '📦', test: 'deserialize(serialize([1, 2, 3, null, null, 4, 5]))', cost: 'O(n) time and O(n) memory.',
  ask: 'Turn a tree into a text, and build exactly the same tree from the text again.',
  idea: ['Write the tree in the order **node, left, right**. That alone isn’t enough, because you can’t see where a branch ends. So also write down **each empty place**, for example as #.', 'Then reading is easy: take the next word. Is it a #? Then there’s nothing here. Otherwise, make a node, and read its left side, and then its right side, in exactly the same order.'],
  code: `def serialize(root):
    if not root:¤write
        return '#'¤write
    return (f'{root.val} {serialize(root.left)} '¤write!
            f'{serialize(root.right)}')¤write

def deserialize(data):
    words = iter(data.split())¤init
    def build():
        word = next(words)¤read
        if word == '#':¤empty
            return None¤empty
        node = TreeNode(int(word))¤read
        node.left, node.right = build(), build()¤read
        return node¤read
    return build()¤done`,
  run(s) {
    const T = tree([1, 2, 3, null, null, 4, 5]), W = '1 2 # # 3 4 # # 5 # #'.split(' '), O = []; const v = (k, i) => [row(W, { max: 30, is: { now: k, dim: j => j < k } }), T.draw({ is: { now: i, none: j => !O.includes(j) } })], w = (n, i) => [row(W.map((x, j) => j < n ? x : ''), { max: 30, is: { ghost: j => j >= n } }), T.draw({ is: { now: i, hit: j => j < i } })];
    s('write', 'Write down the **1**. Then comes its left side.', ...w(1, 0)); s('write', 'The **2**, and a **#** for each of its two empty places. So the left side of the 1 is finished.', ...w(4, 1)); s('write', 'Now the right side of the 1: the **3**.', ...w(5, 2)); s('write', 'Its left side: the **4**, with two empty places.', ...w(8, 3)); s('write', 'And its right side: the **5**, with two empty places. The whole tree is a text now.', ...w(11, 4));
    s('init', 'Now the way back, from the text alone.', ...v(-1)); let k = 0; const id = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4 }, say = { 1: 'It’s the root, and next comes its left side', 3: 'It’s the right side of the 1', 5: 'It’s the right side of the 3', 2: 'It’s the left side of the 1', 4: 'It’s the left side of the 3' };
    while (k < W.length) { if (W[k] === '#') { s('empty', `Two times **#**: the ${W[k - 1]} has no children.`, ...v(k)); k += 2; } else { O.push(id[W[k]]); s('read', `**${W[k]}** is a node. ${say[W[k]]}.`, ...v(k, id[W[k]])); k++; } }
    s('done', 'The same tree as before. 🎉', ...v(99)); return [1, 2, 3, null, null, 4, 5]; } },
}))(KIT);
