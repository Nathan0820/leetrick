// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ chain, facts }) => ({
  title: 'What is a linked list?', test: 'removeValue(L([6, 1, 6, 2]), 6)', fig: 'Remove every 6 from the list.', ask: 'A linked list is like a **treasure hunt**: each node has a value, and an arrow to the next node.',
  what: ['There are no numbered boxes. To get to the fifth node, you have to follow the arrows from the beginning. But if you’re already there, you can remove or add a node **by changing one arrow**.', 'The first node is a special case, because no arrow points to it. That’s why people put a **dummy** in front: an extra node, so that every real node has one before it.'],
  ops: [['Go to the next node', 'node = node.next', 'O(1)'], ['Remove the next node', 'node.next = node.next.next', 'O(1)'], ['Put x behind a node', 'x.next = node.next; node.next = x', 'O(1)'], ['Get to the k-th node', 'for _ in range(k): node = node.next', 'O(k)']],
  use: ['You get a `ListNode`, so there’s no choice', 'You turn, cut or merge a list without extra space', 'You often add and remove at both ends', 'You look for a loop, or for the middle'],
  trap: 'Before you change an arrow, make sure that you can still get to the rest. If the only arrow is gone, the rest of the list is lost.',
  code: `def removeValue(head, value):
    dummy = ListNode(0, head)¤init
    node = dummy¤init
    while node.next:
        if node.next.val == value:¤skip
            node.next = node.next.next¤skip!
        else:
            node = node.next¤walk
    return dummy.next¤done`,
  run(s) { const V = ['0', 6, 1, 6, 2]; let gone = [], at = 0; const v = (is = {}) => { const keep = V.map((x, i) => i).filter(i => !gone.includes(i)); return chain(keep.map(i => V[i]), { label: 'The list, with the dummy in front', is: { ...Object.fromEntries(Object.entries(is).map(([k, i]) => [k, keep.indexOf(i)])), dim: 0 }, ptr: { node: keep.indexOf(at) } }); };
    s('init', 'A dummy in front', 'The 0 in front is the dummy. It isn’t part of the list, but now even the first 6 has a node before it.', v());
    gone = [1]; s('skip', 'Jump over the first 6', 'The next value is a 6. So the arrow of node now goes **past it**. Nobody points to that 6 anymore, so it’s gone.', v());
    at = 2; s('walk', 'The 1 may stay', 'The next value is 1. That’s fine, so node walks on.', v({ now: 2 }));
    gone = [1, 3]; s('skip', 'Jump over the other 6', 'It’s a 6 again. One arrow changes, and the 6 is gone.', v());
    at = 4; s('walk', 'The 2 may stay', 'node walks on, and now there’s nothing behind it.', v({ now: 4 }));
    s('done', 'Leave out the dummy', 'The real list begins **behind the dummy**. 🎉', v({ hit: 2 })); return [1, 2]; },
  tip: 'To remove a node, stand on the one before it.',
  quiz: [['What’s the dummy good for?', ['It makes the list shorter', 'Even the first node has one before it, so it’s no special case', 'It marks the end of the list'], 1, 'Without it, you’d need extra code for when the head itself has to go.'], ['After we’ve jumped over a 6, why does node stay where it is?', ['The new next node could be a 6, too', 'Because the list is over', 'It’s a mistake, but it doesn’t matter'], 0, 'With two 6s in a row, walking on would miss the second one.']],
  first: [206, 21, 141] }))(KIT);
