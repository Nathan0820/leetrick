// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ tree, chips, row }) => ({
  title: 'What is a heap?', test: 'smallest([7, 3, 9, 1, 5], 3)', fig: 'Give me the 3 smallest numbers, in order.', ask: 'A heap is like the **waiting room of a hospital**: the most urgent one is always next, no matter who came first.',
  what: ['You put things in, in any order, and you always get the **smallest one** out. It’s not a sorted list! Only the top is sure to be right. That’s less work, and often it’s enough.', 'Inside, it’s a tree with one rule: **a parent is never larger than its children**. The tree lives in a normal list. The children of index i are at 2i + 1 and 2i + 2.'],
  ops: [['Put x in', 'heappush(heap, x)', 'O(log n)'], ['Take the smallest one out', 'heappop(heap)', 'O(log n)'], ['Only look at the smallest one', 'heap[0]', 'O(1)'], ['Turn a list into a heap', 'heapify(nums)', 'O(n)']],
  use: ['You need the smallest or the largest one, again and again', 'New things come in between', 'The problem says “the k largest” or “the k closest”', 'You merge several sorted lists'],
  trap: 'Python’s heap always gives you the smallest one. For the largest one, put the numbers in with a minus: `heappush(heap, -x)`.',
  code: `def smallest(nums, k):
    heapify(nums)¤init!
    out = []
    for _ in range(k):
        out.append(heappop(nums))¤pop
    return out¤done`,
  run(s) { let H = [7, 3, 9, 1, 5]; const O = [];
    const down = i => { for (;;) { let c = 2 * i + 1; if (c >= H.length) return; if (c + 1 < H.length && H[c + 1] < H[c]) c++; if (H[c] >= H[i]) return; [H[c], H[i]] = [H[i], H[c]]; i = c; } };
    const v = is => [tree(H).draw({ label: 'The heap', is }), row(H, { label: 'The same heap as a list', is, names: true }), chips('out', O, { none: 'Still empty' })];
    down(1); down(0); s('init', 'heapify puts it in order', 'Now every parent is smaller than its children, so the **1** is at the top. The rest isn’t sorted, and that’s fine.', ...v({ now: 0 }));
    for (let i = 0; i < 3; i++) { const x = H[0], last = H.pop(); H[0] = last; down(0); O.push(x); s('pop', `Take the ${x}`, `The top goes out. Then the last number moves to the top and **sinks down** until the rule holds again. Now the ${H[0]} is on top.`, ...v({ now: 0 })); }
    s('done', 'The 7 and the 9 stayed', 'We got 1, 3 and 5, and we never had to sort the others. 🎉', ...v({})); return O; },
  tip: 'Only the top is sure to be the smallest one. The rest is only roughly in order.',
  quiz: [['What do you know about heap[1]?', ['It’s the second smallest number', 'It’s not smaller than heap[0]', 'It’s the largest number'], 1, 'The second smallest one could also be at index 2. Only the top is sure.'], ['When is a heap better than sorting once?', ['When new numbers keep coming in', 'When you need all the numbers in order', 'Always'], 0, 'If nothing changes, sorting once is fine. If new numbers come in, you’d have to sort again and again.']],
  first: [703, 1046, 973] }))(KIT);
