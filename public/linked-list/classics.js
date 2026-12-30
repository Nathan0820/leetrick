// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
206: { under: 'pull-to-the-front', emoji: '🔄', test: 'reverseList([1, 2, 3, 4])', cost: 'O(n) time and O(1) memory.',
  ask: 'Turn a linked list around, so that the last node comes first.',
  idea: ['You don’t have to move any nodes. You only turn **the arrows** around, one after the other.', 'But as soon as you turn an arrow around, you lose the way to the rest. So always do it in this order: **save the next node**, turn the arrow around, and take a step forward.'],
  code: `def reverseList(head):
    prev = None¤init
    while head:
        rest = head.next      # save the way¤go
        head.next = prev      # turn the arrow¤go!
        prev = head¤go
        head = rest¤go
    return prev¤done`,
  run(s) { const v = (k, is) => chain([1, 2, 3, 4], { links: [0, 1, 2, 3].map(i => i < k ? i < k - 1 ? '<' : ' ' : i === 3 ? '0' : '>').join(''), ptr: { prev: k - 1, head: k }, is }); s('init', 'We stand on the first node, and there’s nothing behind us yet.', v(0, { now: 0 })); for (let k = 1; k <= 4; k++) s('go', `Save the way to ${k < 4 ? `the ${k + 1}` : 'the end'}, and turn the arrow of the **${k}** around. Now it points to ${k > 1 ? `the ${k - 1}` : 'nothing'}.`, v(k, { hit: i => i < k, now: k })); s('done', 'All the arrows are turned around, and the 4 is the new head. 🎉', v(4, { hit: () => 1 })); return [4, 3, 2, 1]; } },
21: { under: 'dummy-in-front', emoji: '🤐', test: 'mergeTwoLists([1, 4, 6], [2, 3, 7])', cost: 'O(n + m) time and O(1) memory.',
  ask: 'Merge two sorted lists into one sorted list.',
  idea: ['The smallest number is always at the front of **one of the two lists**. Take it, append it to the result, and ask again.', 'Which node is the first one? You don’t want an extra case for that. So begin with a **dummy node**, and append everything to it. At the end, the answer starts behind the dummy. And when one list is empty, hang on the rest of the other one.'],
  code: `def mergeTwoLists(list1, list2):
    tail = dummy = ListNode()¤init
    while list1 and list2:
        if list1.val <= list2.val:¤go!
            tail.next = list1¤go
            list1 = list1.next¤go
        else:
            tail.next = list2¤go
            list2 = list2.next¤go
        tail = tail.next¤go
    tail.next = list1 or list2  # hang on the rest¤rest
    return dummy.next¤done`,
  run(s) { const A = [1, 4, 6], B = [2, 3, 7], R = []; let i = 0, j = 0; const v = is => [chain(A, { label: 'List a', is: { now: is && i, dim: k => k < i } }), chain(B, { label: 'List b', is: { now: is && j, dim: k => k < j } }), chain(['D', ...R], { label: 'The result, behind the dummy', is: { ghost: 0, hit: R.length } })]; s('init', 'The dummy D makes sure that there’s always a node to append to.', ...v()); while (i < 3 && j < 3) { const a = A[i], b = B[j]; R.push(a <= b ? A[i++] : B[j++]); s('go', `${a} or ${b}? The **${Math.min(a, b)}** is smaller, so it’s next.`, ...v(1)); } R.push(...A.slice(i), ...B.slice(j)); i = j = 3; s('rest', 'List a is empty. Hang on the rest of list b, without looking at it.', ...v()); s('done', 'The answer begins behind the dummy. 🎉', ...v()); return R; } },
143: { under: 'cut-and-merge', emoji: '🧥', test: 'reorderList([1, 2, 3, 4, 5])', cost: 'O(n) time and O(1) memory.',
  ask: 'Reorder the list so that it goes: first, last, second, second to last, and so on.',
  idea: ['You’d need to walk from both ends, but a list only goes forward. So **prepare the back half**: find the middle, cut there, and turn the second half around.', 'Now you have two short lists that both go forward. Merge them **like a zipper**: one from the left, one from the right. Three small tools that you already know, one after the other.'],
  code: `def reorderList(head):
    slow = fast = head¤mid
    while fast.next and fast.next.next:¤mid
        slow, fast = slow.next, fast.next.next¤mid
    node = slow.next  # where the second half starts¤cut
    slow.next = None¤cut
    prev = None
    while node:¤turn!
        rest = node.next¤turn
        node.next = prev¤turn
        prev = node¤turn
        node = rest¤turn
    while prev:¤zip
        head.next, head = prev, head.next¤zip
        prev.next, prev = head, prev.next¤zip`,
  run(s) { const A = [1, 2, 3, 4, 5], v = (p, is) => chain(A, { ptr: p, is }); s('mid', 'First find the middle: slow takes one step, and fast takes two.', v({ slow: 0, fast: 0 })); s('mid', 'One round later.', v({ slow: 1, fast: 2 })); s('mid', 'Fast is at the end, so **slow is in the middle**.', v({ slow: 2, fast: 4 }, { now: 2 })); s('cut', 'Cut behind the middle.', chain([1, 2, 3], { label: 'Front half', is: { a: () => 1 } }), chain([4, 5], { label: 'Back half', is: { nb: () => 1 } })); s('turn', 'Turn the back half around, exactly like in “Reverse Linked List”.', chain([1, 2, 3], { label: 'Front half', is: { a: () => 1 } }), chain([5, 4], { label: 'Back half, turned around', is: { nb: () => 1 } })); s('zip', 'Now the zipper: the 5 goes behind the 1.', chain([1, 5, 2, 3], { label: 'The result', is: { nb: 1, a: () => 1 } }), chain([4], { label: 'Still to do', is: { nb: 0 } })); s('zip', 'And the 4 goes behind the 2. 🎉', chain([1, 5, 2, 4, 3], { label: 'The result', is: { nb: [1, 3], a: () => 1 } })); return [1, 5, 2, 4, 3]; } },
19: { under: 'keep-the-distance', emoji: '📏', test: 'removeNthFromEnd([1, 2, 3, 4, 5], 2)', cost: 'O(n) time, in a single pass.',
  ask: 'Remove the n-th node, counted from the end.',
  idea: ['You don’t know where the end is until you’re there. So send someone **ahead**: the front pointer walks n steps, and only then does the back pointer start.', 'From now on, both walk together, and the distance stays the same. When the front one falls off the end, the back one stands **right before the node** that has to go. A dummy in front helps if that’s the very first node.'],
  code: `def removeNthFromEnd(head, n):
    back = dummy = ListNode(0, head)¤init
    front = head¤init
    for _ in range(n):¤ahead
        front = front.next¤ahead
    while front:¤walk!
        front, back = front.next, back.next¤walk
    back.next = back.next.next  # jump over it¤cut
    return dummy.next¤cut`,
  run(s) { const v = (b, f, is = {}) => chain(['D', 1, 2, 3, 4, 5], { max: 36, ptr: { back: b, front: f }, is: { ...is, ghost: 0 } }); s('init', 'We want to remove the **2nd** node from the end. The dummy D stands in front.', v(0, 1)); s('ahead', 'The front pointer goes 1 step ahead …', v(0, 2, { a: 2 })); s('ahead', '… and a second one. That’s enough distance.', v(0, 3, { a: [2, 3] })); for (const k of [1, 2]) s('walk', 'Both take a step.', v(k, k + 3)); s('walk', 'Front has fallen off the end. So the node behind **back** is the one we want.', v(3, 9, { bad: 4 })); s('cut', 'Jump over the 4. Done! 🎉', chain(['D', 1, 2, 3, 5], { is: { ghost: 0 } })); return [1, 2, 3, 5]; } },
138: { under: 'weave-the-copies', emoji: '📋', fig: 'Three nodes, with extra arrows', test: 'copyRandomList([[7, 2], [3, 0], [9, 2]])', cost: 'O(n) time and O(n) memory.',
  ask: 'Each node has a second arrow that points to any node, or to nothing. Make a complete copy of the list with new nodes.',
  idea: ['The second arrow may point to a node that you haven’t copied yet. So do it in **two rounds**: first create all the new nodes, and then draw the arrows.', 'For the arrows, you need to know: which copy belongs to which original? A **dictionary** from old to new knows it. If the old node points to X, then the copy points to the copy of X.'],
  code: `def copyRandomList(head):
    copy = {None: None}¤init
    node = head¤node
    while node:¤node
        copy[node] = Node(node.val)¤node
        node = node.next¤node
    node = head
    while node:
        copy[node].next = copy[node.next]¤link!
        copy[node].random = copy[node.random]¤link
        node = node.next¤link
    return copy[head]¤done`,
  run(s) { const V = [7, 3, 9], R = [2, 0, 2]; const v = (k, m, i) => [chain(V, { label: 'The original', is: { now: i }, names: R.map(r => 'extra: ' + V[r]), max: 62 }), chain(V.map((x, j) => j < k ? x + '′' : ''), { label: 'The copy', links: V.map((_, j) => j < m ? j === 2 ? '0' : '>' : ' ').join(''), is: { hit: i, ghost: j => j >= k }, names: R.map((r, j) => j < m ? 'extra: ' + V[r] + '′' : '–'), max: 62 })]; s('init', 'The extra arrows point anywhere. For example, the 7 points to the 9.', ...v(0, 0)); V.forEach((x, i) => s('node', `**Round 1**: create a copy of the ${x}, and remember that they belong together.`, ...v(i + 1, 0, i))); V.forEach((x, i) => s('link', `**Round 2**: the ${x} has an extra arrow to the ${V[R[i]]}. So ${x}′ points to **${V[R[i]]}′**.`, ...v(3, i + 1, i))); s('done', 'A complete copy, and no arrow leads back to the original. 🎉', ...v(3, 3)); return [[7, 2], [3, 0], [9, 2]]; } },
2: { under: 'build-from-the-back', emoji: '➕', test: 'addTwoNumbers([2, 4, 7], [5, 6, 4])', cost: 'O(max(n, m)) time.',
  ask: 'Two numbers are stored as lists, with the **last digit first**. So [2, 4, 7] is 742. Return their sum in the same form.',
  idea: ['That the last digit comes first is actually handy: adding on paper also starts with the last digits.', 'Add both digits and the **carry**. The new digit is the sum % 10, and the new carry is the sum // 10. Go on while there’s still a digit **or a carry**.'],
  trap: 'At the end, a carry can be left over. 742 + 465 has four digits.',
  code: `def addTwoNumbers(l1, l2):
    tail = dummy = ListNode()¤init
    carry = 0¤init
    while l1 or l2 or carry:
        total = carry¤go
        if l1:¤go
            total += l1.val¤go
            l1 = l1.next¤go
        if l2:¤go
            total += l2.val¤go
            l2 = l2.next¤go
        carry, digit = divmod(total, 10)¤go!
        tail.next = ListNode(digit)¤go
        tail = tail.next¤go
    return dummy.next¤done`,
  run(s) { const A = [2, 4, 7], B = [5, 6, 4], R = []; let c = 0; const v = i => [chain(A, { label: '742, backward', is: { now: i } }), chain(B, { label: '465, backward', is: { now: i } }), chain([...R, ...Array(4 - R.length).fill('')], { label: 'The sum, backward', links: R.map((_, k) => k === 3 ? '0' : k < R.length - 1 ? '>' : ' ').join(''), is: { hit: i, ghost: k => k >= R.length } }), facts({ Carry: c })]; s('init', '742 + 465. We begin with the last digits, and they’re in front.', ...v(-1)); for (let i = 0; i < 3 || c; i++) { const o = c, t = (A[i] ?? 0) + (B[i] ?? 0) + c; R.push(t % 10); c = t / 10 | 0; s('go', i < 3 ? `${A[i]} + ${B[i]}${o ? ` + ${o}` : ''} = ${t}. Write down **${t % 10}**${c ? `, and carry ${c}` : ''}.` : `Both lists are empty, but there’s still a carry. Write down **${t}**.`, ...v(i)); } s('done', 'Read backward, that’s **1207**. 🎉', ...v(-1)); return R; } },
141: { under: 'close-the-ring', emoji: '🐢', fig: 'A list with a loop: the 5 points back to the 2', test: 'hasCycle(loop([1, 2, 3, 4, 5], 1))', cost: 'O(n) time and O(1) memory.',
  ask: 'Does the list have a loop, so that you’d walk forever?',
  idea: ['You could remember all the nodes that you’ve visited. But it also works without any memory: send off **two walkers**. The slow one takes one step at a time, and the fast one takes two.', 'Without a loop, the fast one reaches the end. With a loop, both are running in circles at some point, and the fast one gets **one step closer** each time. So it can’t jump over the slow one: they must meet.'],
  code: `def hasCycle(head):
    slow = fast = head¤init
    while fast and fast.next:
        slow = slow.next¤go
        fast = fast.next.next¤go
        if slow is fast:¤go!
            return True¤go
    return False`,
  run(s) { const at = { 1: [0, 40], 2: [28, 40], 3: [60, 0], 4: [96, 40], 5: [60, 84] }, E = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 2]], nx = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 2 }; let a = 1, b = 1; const v = () => [net(at, E, { dir: 1, is: { hit: k => a === b && a > 1 && +k === a, a, nb: b } }), facts({ Slow: a, Fast: b })]; s('init', 'Both start at the 1. Slow is blue, and fast is pink.', ...v()); do { a = nx[a]; b = nx[nx[b]]; s('go', a === b ? `They meet at the **${a}**. So there’s a loop! 🎉` : `Slow goes to ${a}, and fast goes to ${b}.`, ...v()); } while (a !== b); return true; } },
287: { under: 'close-the-ring', emoji: '🕳️', test: 'findDuplicate([1, 3, 4, 2, 5, 3])', cost: 'O(n) time and O(1) memory.',
  ask: 'The list has n + 1 numbers from 1 to n, so one of them appears more than once. Find it without changing the list, and with O(1) memory.',
  idea: ['Read each position as a node, and its value as an **arrow**: from position i, you go to position `nums[i]`. If two positions have the same value, then two arrows lead to the same node. That’s where a **loop begins**.', 'So find the start of the loop. First let slow and fast meet. Then put one of them back to the start, and let both walk **one step at a time**. They meet exactly where the loop begins.'],
  code: `def findDuplicate(nums):
    slow = fast = 0¤init
    while True:
        slow = nums[slow]¤meet
        fast = nums[nums[fast]]¤meet
        if slow == fast:¤meet
            break¤meet
    slow = 0  # back to the start¤back!
    while slow != fast:
        slow, fast = nums[slow], nums[fast]¤walk
    return slow¤done`,
  run(s) {
    const A = [1, 3, 4, 2, 5, 3], at = { 0: [0, 50], 1: [24, 50], 3: [48, 50], 2: [72, 0], 4: [98, 50], 5: [72, 100] }, E = [[0, 1], [1, 3], [3, 2], [2, 4], [4, 5], [5, 3]]; let a = 0, b = 0; const v = is => [row(A, { names: true, is: is ? {} : { a, nb: b } }), net(at, E, { dir: 1, is: is || { a, nb: b }, line: e => is?.loop && ![0, 1].includes(e[0]) ? 'hot' : '' })];
    s('init', 'Position 0 has a 1, so there’s an arrow from 0 to 1. The positions 1 and 5 both have a **3**. So two arrows lead to 3, and there’s a **loop**.', ...v({ now: 3, loop: 1 }));
    do { a = A[a]; b = A[A[b]]; s('meet', a === b ? `Slow and fast meet at **${a}**, inside of the loop.` : `Slow goes to ${a}, and fast takes two steps to ${b}.`, ...v(a === b ? { hit: a } : null)); } while (a !== b);
    a = 0; s('back', 'Slow goes back to the start, and fast stays. From now on, both take single steps.', ...v());
    while (a !== b) { a = A[a]; b = A[b]; if (a !== b) s('walk', `Slow goes to ${a}, and fast goes to ${b}.`, ...v()); }
    s('done', `They meet at **${a}**. That’s where the loop begins, so ${a} is the duplicate. 🎉`, ...v({ hit: a })); return a; } },
146: { under: 'list-for-every-count', emoji: '🗄️', test: 'run(2, "put 1 A", "put 2 B", "get 1", "put 3 C", "get 2", "get 3")', cost: 'O(1) for get and for put.',
  ask: 'Build a memory with a fixed size. When it’s full, it throws out whatever hasn’t been used for the **longest time**. Both `get` and `put` must take O(1).',
  idea: ['You need two things at once. **Finding** a key in O(1): that’s a dictionary. And knowing the **order** of use: that’s a list, with the oldest one on the left and the newest one on the right.', 'To move an entry from the middle to the right, a **doubly linked list** is perfect: each node knows both neighbors, so you can take it out in O(1). The dictionary leads you directly to the node.', 'Two dummies stand at the ends, `left` and `right`. So every real node always has two neighbors, and `remove` and `insert` don’t need any `if`.'],
  trap: 'Each node must know its own **key**, and not only its value. When the oldest node goes, that’s how you find it in the dictionary: `del self.cache[lru.key]`.',
  code: `class Node:
    def __init__(self, key, val):
        self.key = key
        self.val = val
        self.next = None
        self.prev = None
class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity¤init
        self.cache = {}¤init
        self.left, self.right = Node(0, 0), Node(0, 0)¤init
        self.left.next = self.right¤init
        self.right.prev = self.left¤init
    def remove(self, node):¤get
        prev, next = node.prev, node.next¤get
        prev.next, next.prev = next, prev¤get
    def insert(self, node):  # just before the right end¤get
        prev, cur = self.right.prev, self.right¤get
        node.prev, node.next = prev, cur¤get
        prev.next = cur.prev = node¤get
    def get(self, key):
        if key not in self.cache:¤miss
            return -1¤miss
        node = self.cache[key]¤get
        self.remove(node)¤get!
        self.insert(node)  # now the newest¤get
        return node.val¤get
    def put(self, key, value):
        if key in self.cache:¤put
            self.remove(self.cache[key])¤put
        self.cache[key] = Node(key, value)¤put
        self.insert(self.cache[key])¤put
        if len(self.cache) > self.cap:¤out
            lru = self.left.next¤out
            self.remove(lru)¤out
            del self.cache[lru.key]¤out`,
  run(s) { let L = []; const O = []; const v = is => [chain(['left', ...L.map(x => x.join(' ')), 'right'], { max: 52, links: '='.repeat(L.length + 1) + ' ', is: { ...is, ghost: i => i === 0 || i === L.length + 1 } }), chips('The dictionary knows', L.map(x => x[0]).sort()), chips('Answers', O, { none: 'None yet' })]; s('init', 'There’s room for **2** entries. The oldest one is next to `left`, and the newest one next to `right`.', ...v()); for (const c of ['p1A', 'p2B', 'g1', 'p3C', 'g2', 'g3']) { const k = c[1], i = L.findIndex(x => x[0] === k); if (c[0] === 'g') { if (i < 0) { O.push(-1); s('miss', `**get ${k}**: it isn’t in the dictionary anymore. The answer is −1.`, ...v()); } else { const x = L.splice(i, 1)[0]; L.push(x); O.push(x[1]); s('get', `**get ${k}**: that’s **${x[1]}**. It was just used, so it moves to the right.${k === '3' ? ' 🎉' : ''}`, ...v({ hit: L.length })); } } else { L.push([k, c[2]]); s('put', `**put ${k}**: the new entry goes to the right.`, ...v({ now: L.length })); if (L.length > 2) { const x = L[0]; s('out', `That’s one too many. The oldest one is on the left: **${x[0]}**.`, ...v({ bad: 1 })); L.shift(); s('out', `Entry ${x[0]} is gone, from the list and from the dictionary.`, ...v()); } } } return O; } },
23: { under: 'cut-and-merge', emoji: '🏟️', test: 'mergeKLists([[1, 4], [1, 3], [2]])', cost: 'O(n log k) for n nodes in k lists. The heap has at most k entries.',
  ask: 'Merge k sorted lists into one sorted list.',
  idea: ['Each list is sorted. So the smallest number of all must be at the **front** of one of the lists. You never have to look further back.', 'Keep all the fronts in a **heap**, and it tells you the smallest one in O(log k). Take it out, and put the next number of the **same list** in. So the heap needs to know which list a number came from.', 'There’s another way that’s just as fast: merge the lists in pairs, like in “Cut in half, merge back”, until one is left.'],
  trap: 'Put `(value, index)` into the heap, and not the node. With two equal values, Python compares what comes next. It can compare two indexes, but not two nodes.',
  code: `def mergeKLists(lists):
    if not lists:¤init
        return None
    heap = []¤init
    dummy = cur = ListNode()¤init
    for i, head in enumerate(lists):¤fill
        if head:¤fill
            heapq.heappush(heap, (head.val, i))¤fill
    while heap:
        val, idx = heapq.heappop(heap)¤take!
        cur.next = ListNode(val)¤take
        cur = cur.next¤take
        lists[idx] = lists[idx].next¤take
        if lists[idx]:¤take
            heapq.heappush(heap, (lists[idx].val, idx))¤take
    return dummy.next¤done`,
  run(s) {
    const L = [[1, 4], [1, 3], [2]], at = [0, 0, 0], Z = []; let H = []; const order = () => H.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const v = i => [...L.map((l, k) => chain(l, { max: 34, label: `List ${k}`, is: { dim: x => x < at[k], [k === i ? 'now' : 'a']: x => x === at[k] } })), chips('The heap: the front of each list', H.map(([x, k]) => [`list ${k}`, x]), { none: 'Empty' }), Z.length ? chain(Z, { max: 34, label: 'The new list', is: { hit: Z.length - 1 } }) : ''];
    s('init', 'Three sorted lists. The new list begins with a dummy, and the heap is empty.', ...v());
    H = L.map((l, k) => [l[0], k]); order(); s('fill', 'Put the **front** of each list into the heap: the value, and the number of its list.', ...v());
    while (H.length) { const [x, k] = H.shift(); Z.push(x); at[k]++; const y = L[k][at[k]]; if (y !== undefined) { H.push([y, k]); order(); } s('take', `The smallest one is the **${x}** from list ${k}. It goes to the end of the new list. ${y === undefined ? `List ${k} is **empty** now, so nothing new goes into the heap.` : `Behind it comes the **${y}**, so that goes into the heap.`}`, ...v(y === undefined ? undefined : k)); }
    s('done', 'The heap is empty, so all the lists are. You never compared more than three fronts. 🎉', ...v()); return Z; } },
25: { under: 'count-then-flip', emoji: '🔁', test: 'reverseKGroup([1, 2, 3, 4, 5], 2)', cost: 'O(n) time. One call per group waits, so that’s O(n / k) memory.',
  ask: 'Turn the list around in groups of k nodes. If fewer than k are left at the end, they stay as they are.',
  idea: ['First **count**: are there k nodes? If not, this part stays as it is, and you’re done.', 'If there are, let the function solve **the rest** first, everything behind this group. You get back the front of a list that’s already finished.', 'Now turn the arrows of your own group around. The first node points to the finished rest, the second one to the first one, and so on. So there are **no loose ends** to tie together.'],
  trap: 'Each group is one more call that waits. With 5,000 nodes and k = 1, that’s too deep for Python’s normal limit of 1,000 calls. In an interview, say that a loop with a dummy node would need only O(1) memory.',
  code: `def reverseKGroup(head, k):
    cur = head¤count
    grp = 0¤count
    while cur and grp < k:¤count
        cur = cur.next¤count
        grp += 1¤count
    if grp == k:¤rest
        cur = reverseKGroup(cur, k)  # the rest first¤rest
        while grp > 0:¤turn
            temp = head.next¤turn
            head.next = cur¤turn!
            cur = head¤turn
            head = temp¤turn
            grp -= 1¤turn
        head = cur¤back
    return head¤back`,
  run(s) {
    const to = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 0 }; let A = [1, 2, 3, 4, 5], wait = []; const at = x => A.indexOf(x);
    const v = (p = {}, is = {}) => { const ptr = {}, look = {}; for (const k in p) if (p[k]) ptr[k] = at(p[k]); for (const k in is) look[k] = is[k].map(at); return [chain(A, { max: 36, ptr, is: look, links: A.map((x, i) => to[x] && to[x] === A[i + 1] ? '>' : A[i + 1] && to[A[i + 1]] === x ? '<' : i === 4 && !to[x] ? '0' : ' ').join('') }), chips('Groups that wait', wait, { none: 'None' })]; };
    const count = (x, y, z) => { s('count', `Count the group from ${x} on: ${x} and ${y}. That’s **2**, so it’s full.`, ...v({ head: x, cur: z }, { a: [x, y] })); wait.push(`${x}, ${y}`); s('rest', `This group has to **wait**. First, the function calls itself for the rest, from ${z} on.`, ...v({}, { dim: A.filter(q => q < z) })); };
    const turn = (x, cur, next, words) => { to[x] = cur; s('turn', `The **${x}** points to the ${cur} now${words}`, ...v({ cur: x, head: next }, { now: [x] })); };
    count(1, 2, 3); count(3, 4, 5);
    s('count', 'Count the group from 5 on. Only the 5 is there, and that’s **1**.', ...v({ head: 5 }, { a: [5] })); s('back', 'Too few, so the 5 stays as it is. Give it back.', ...v({ head: 5 }, { hit: [5] }));
    wait.pop(); turn(3, 5, 4, ', the front of the finished rest.'); turn(4, 3, 5, '. The group is turned around.'); A = [1, 2, 4, 3, 5]; s('back', 'The **4** is the new front. Give 4 → 3 → 5 back.', ...v({ head: 4 }, { hit: [4, 3, 5] }));
    wait.pop(); turn(1, 4, 2, ', the front of the finished rest.'); turn(2, 1, 3, '. The group is turned around.'); A = [2, 1, 4, 3, 5]; s('back', 'The **2** is the new front of the whole list. 🎉', ...v({ head: 2 }, { hit: A })); return A; } },
}))(KIT);
