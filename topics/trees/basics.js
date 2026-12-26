// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ tree }) => ({
  title: 'What is a tree?', test: 'total(T([4, 2, 7, 1, 3]))', fig: 'What’s the sum of all the values in the tree?', ask: 'A tree is like a **family tree**: one node at the top, and each node has up to two children.',
  what: ['The top is called the root, and nodes without children are called leaves. The important thing: **each child is the top of a smaller tree**. So a function that works for a small tree also works for a big one.', 'That’s recursion. Ask yourself only two things. What’s the answer for an empty tree? And if my children already know their answers, what’s mine?'],
  ops: [['Visit every node', 'go(node.left); go(node.right)', 'O(n)'], ['Go down to one leaf', 'node = node.left', 'O(h)'], ['Search in a sorted tree (BST)', 'node.left if x < node.val else node.right', 'O(h)'], ['Level by level', 'deque([root])', 'O(n)']],
  use: ['You get a `TreeNode`', 'Your answer follows from the answers of the children', 'You go level by level, from top to bottom', 'You search in a BST: left is smaller, right is larger'],
  trap: 'Always handle the empty node first: `if not node`. Otherwise you ask None for its children. And h is the height: in a crooked tree, it can be as large as n.',
  code: `def total(node):
    if not node:¤empty
        return 0¤empty
    left = total(node.left)
    right = total(node.right)
    return node.val + left + right¤add!`,
  run(s) { const t = tree([4, 2, 7, 1, 3]), S = {}, v = (is = {}) => t.draw({ label: 'Below each node: the sum of its tree', is: { ...is, a: i => i in S }, sub: S });
    s('empty', 'All the way down to the left', 'First, every node asks its left child. The **1** has no children, so it gets a 0 from each side.', v({ now: 3 }));
    S[3] = 1; s('add', 'The 1 knows its answer', '1 + 0 + 0 = **1**. It gives that to its parent.', v({ now: 3 }));
    S[4] = 3; s('add', 'So does the 3', '3 + 0 + 0 = **3**.', v({ now: 4 }));
    S[1] = 6; s('add', 'Now it’s the 2’s turn', 'Both children have answered: 2 + 1 + 3 = **6**. The 2 doesn’t need to know how they did it.', v({ now: 1 }));
    S[2] = 7; s('add', 'The right side of the root', 'The 7 is a leaf, so its sum is **7**.', v({ now: 2 }));
    S[0] = 17; s('add', 'The root adds it all up', '4 + 6 + 7 = **17**. Each node did only one small sum. 🎉', v({ hit: 0 })); return 17; },
  tip: 'Trust that the children give you the right answer. You only do the last step.',
  quiz: [['What does total return for an empty tree?', ['None', '0', 'An error'], 1, 'Zero, because there’s nothing to add. This is where the recursion ends.'], ['Which node knows its answer first?', ['The root', 'A leaf', 'All at the same time'], 1, 'A leaf doesn’t have to wait for anybody. The answers come from the bottom to the top.']],
  first: [226, 104, 102] }))(KIT);
