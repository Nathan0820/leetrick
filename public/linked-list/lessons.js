// Every lesson: the trick, a LeetCode problem, Python code, a step generator, a quiz and practice links.
// In `code`, text after ¤ is a tag; a step names a tag to say which lines are running (one tag can mark several lines).
// Each step is add(tag, note, stage, memory, options). Text fields use `code` and **bold**.

const md = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/`([^`]+)`/g, (_, c) => `<code${c.length < 19 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*([^*]+)\*\*/g, (_, b) => `<b${/^\S+ .{1,9}$/.test(b) ? ' class="nb"' : ''}>${b}</b>`);
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const num = x => String(x).replace('-', '−');
const s1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ---------- drawing helpers (return HTML strings) ----------
const tags = (ptr, i, tone = 0) => Object.entries(ptr).map(([k, at], j) => at === i ? `<i class="p${j + tone}">${k}</i>` : '').join('');
// A linked list. The nodes stay where they are, and next[i] says where the arrow of node i goes:
// a node's index, null for the end of the list, or undefined for no arrow at all. Without next, every node points to the one on its right.
// Arrows between neighbors sit in the gaps. Longer ones are arcs, which need `room` (pixels above the nodes). hot: arrows to paint red.
// more: extra arcs [from, to, class]. low: names go under the pointers. A value of null is an empty place that a longer arrow passes through; '' is just empty.
function chain(vals, { next, cls = () => '', ptr, names, label = '', room = 0, hot = [], more = [], both = false, tone = 0, low = false } = {}) {
  const n = vals.length, W = 3 * n + 1, there = i => vals[i] !== null && vals[i] !== '', nx = next || vals.map((v, i) => { const j = vals.findIndex((w, k) => k > i && w !== null); return !there(i) ? undefined : j < 0 ? null : there(j) ? j : undefined; });
  const passes = vals.includes(null), gap = i => { // the gap to the right of node i (−1: to the left of the first)
    if (passes) { const from = range(0, i).reverse().find(there), to = nx[from]; return from === undefined || to === undefined ? '' : to === null ? from === i ? 'nil' : '' : to > i ? to === i + 1 ? 'r' : 'thru' : ''; }
    const r = nx[i] === i + 1, l = i + 1 < n && nx[i + 1] === i, c = r && (l || both) ? 'd' : r ? 'r' : l ? 'l' : nx[i] === null ? 'nil' : '';
    return c && (r && hot.includes(i) || l && hot.includes(i + 1) || c === 'nil' && hot.includes(i)) ? c + ' hot' : c; };
  const ends = nx.map((j, i) => j === null && !passes && nx[i + 1] === i ? i : -1).filter(i => i >= 0); // the right gap is taken, so the end mark goes left
  const arcs = [...nx.map((j, i) => [i, j, hot.includes(i) ? 'hot' : '']).filter(([i, j]) => !passes && j !== null && j !== undefined && Math.abs(i - j) > 1), ...more];
  const top = room ? `<div class="arcs" style="height:${room}px"><svg viewBox="0 0 ${W} ${room}" preserveAspectRatio="none" aria-hidden="true">${arcs.map(([i, j, c]) => { const s = Math.sign(j - i), a = 3 * i + 2 + .4 * s, b = 3 * j + 2 - .4 * s, h = Math.min(room - 3, 13 + 6 * (Math.abs(i - j) - 1)) / .75; return `<path class="${c}" d="M${a} ${room}C${a} ${room - h} ${b} ${room - h} ${b} ${room - 6}"/>`; }).join('')}</svg>${arcs.map(([i, j, c]) => `<i class="${c}" style="left:${(3 * j + 2 - .4 * Math.sign(j - i)) / W * 100}%"></i>`).join('')}</div>` : '';
  const at = (c, r) => `style="grid-area:${r}/${c}"`;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="chain" style="--n:${n}">${top}<div class="beads">${range(-1, n - 1).map(i => { const c = (i < 0 ? '' : gap(i)) || (ends.includes(i + 1) ? 'nil left' + (hot.includes(i + 1) ? ' hot' : '') : ''); return c ? `<i class="ar ${c}" ${at(2 * i + 3, 1)}></i>` : ''; }).join('')}${vals.map((v, i) => there(i) ? `<div class="cell ${cls(i)}" ${at(2 * i + 2, 1)}>${num(v)}</div>` : v === null && gap(i) !== '' && gap(i) !== 'nil' ? `<i class="ar thru" ${at(2 * i + 2, 1)}></i>` : '').join('')}${names ? names.map((x, i) => `<small ${at(2 * i + 2, low ? 4 : 2)}>${x}</small>`).join('') : ''}${ptr ? vals.map((_, i) => `<div class="ptrs" ${at(2 * i + 2, 3)}>${tags(ptr, i, tone)}</div>`).join('') : ''}</div></div></div>`;
}
const seq = n => range(1, n).map(i => i === n ? null : i);
const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>`;
// The panel under the drawing. A third entry gives a chip a color class.
const chips = (list, none = 'Nothing yet') => `<div class="chips">${list.map(([k, v, c = '']) => `<span class="chip ${c}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>`).join('')}${list.length ? '' : `<em>${none}</em>`}</div>`;
const panel = (icon, title, html) => `<p>${icon} ${title}</p>${html}`;

const LESSONS = [
// ------------------------------------------------------------------ move the arrows
{
  id: 'dummy-in-front', emoji: '🎭', name: 'Put a dummy in front', group: 'Move the arrows',
  signal: 'The first node itself may disappear', lc: [82, 'Remove Duplicates from Sorted List II', 'remove-duplicates-from-sorted-list-ii', 'Medium'],
  idea: ['To remove a node, you change the arrow of the node **before** it. That works for every node except the first, because nobody stands before the first.',
    'So hire an actor. Put a **dummy** in front of the list. Now every real node has someone before it, and the special case is gone.',
    'In this problem, keep a second pointer called `last_kept`: the last node that will surely stay. When a group of equal nodes ends, point `last_kept` right behind the group. In the end, the answer starts at `dummy.next`, whoever that turns out to be.'],
  hold: 'The last node that is safe.', arrows: 'Only the arrow of `last_kept`. It jumps over the whole group.', why: 'With a dummy, every node that could go has a node before it.', cost: 'O(n) time and O(1) space.',
  problem: 'The list is sorted. Remove **every** number that appears more than once. Here: `1 → 1 → 2 → 3 → 3 → 4`.',
  trap: 'Don’t move `last_kept` after a cut. The node behind the group might be the start of another group that has to go.',
  code: `def deleteDuplicates(head):
    dummy = last_kept = ListNode(0, head)¤init
    while head:
        if head.next and head.val == head.next.val:
            while head.next and head.val == head.next.val:
                head = head.next¤skip
            last_kept.next = head.next¤cut
        else:
            last_kept = head¤keep
        head = head.next
    return dummy.next¤done`, jump: 'Next group ⏭',
  run(add) {
    const v = ['D', 1, 1, 2, 3, 3, 4], nx = seq(7), gone = new Set(); let last = 0, hot = [];
    const view = (h, on = []) => chain(v, { next: nx, hot, room: 32, cls: i => gone.has(i) ? 'off' : on.includes(i) ? 'bad' : i === h ? 'now' : i === last ? 'a' : '', ptr: { last, head: h } });
    const m = () => panel('🎭', 'Safe so far', chips(range(1, 6).filter(i => i <= last && !gone.has(i)).map(i => [v[i]]), 'Only the dummy'));
    add('init', 'D is the **dummy**. It has no real value, but it stands before the first node. `last_kept` starts there.', view(1), m());
    for (let h = 1; h < 7;) {
      let e = h; while (e < 6 && v[e + 1] === v[h]) e++;
      if (e > h) {
        add('skip', `Two nodes with a **${v[h]}**. Walk to the end of the group. None of them may stay.`, view(e, range(h, e)), m(), { g: 1 });
        nx[last] = nx[e]; range(h, e).forEach(i => gone.add(i)); hot = [last]; add('cut', `Point ${last ? `the ${v[last]}` : 'the dummy'} at the **${v[e + 1]}**. One arrow removes the whole group.`, view(e), m()); hot = [];
      } else { last = h; add('keep', `The ${v[h]} is alone, so it’s **safe**. \`last_kept\` moves here.`, view(h), m(), { g: 1 }); }
      h = e + 1;
    }
    const out = []; for (let i = nx[0]; i !== null; i = nx[i]) out.push(v[i]);
    add('done', `Return what comes after the dummy: **${out.join(' → ')}**. The old first node is gone, and we never needed a special case. 🎉`, chain(out, { cls: () => 'hit' }), m(), { win: 1 });
    return out;
  }, expect: [2, 4],
  quiz: [['Why do you return `dummy.next` and not `head`?', ['Because `head` may have been removed', 'Because the dummy has the wrong value', 'Because it saves one more variable'], 0, '`head` has also walked to the end by now. Only the dummy still knows where the list begins.'],
    ['What happens to `last_kept` right after a group is cut out?', ['It moves to the next node', 'It moves back to the dummy', 'It stays where it is'], 2, 'We don’t know yet if the next node is safe. It could start another group.']],
  practice: [[203, 'Remove Linked List Elements', 'remove-linked-list-elements', 'Easy'], [83, 'Remove Duplicates from Sorted List', 'remove-duplicates-from-sorted-list', 'Easy'], [3217, 'Delete Nodes From Linked List Present in Array', 'delete-nodes-from-linked-list-present-in-array', 'Medium'], [1836, 'Remove Duplicates From an Unsorted Linked List', 'remove-duplicates-from-an-unsorted-linked-list', 'Medium', 1]],
},
{
  id: 'pull-to-the-front', emoji: '🪝', name: 'Pull it to the front', group: 'Move the arrows',
  signal: 'Reverse only a part, in one pass', lc: [92, 'Reverse Linked List II', 'reverse-linked-list-ii', 'Medium'],
  idea: ['You can reverse a whole list by turning each arrow around. For a part in the middle, that leaves loose ends on both sides to sew back on.',
    'Here’s a calmer way. Stand on the node **before** the part and never move. Take the node behind `tail`, and **pull it to the front** of the part. Repeat. Each pull reverses one node more.',
    'The list is whole again after every single pull. So there’s nothing to repair at the end, and you can stop whenever you like.'],
  hold: '`before`, which never moves, and `tail`, the old first node of the part.', arrows: 'Three per pull: around it, out of it, and to it.', why: 'Taking nodes from the back and putting them in front reverses their order.', cost: 'O(n) time and O(1) space, in one pass.',
  problem: 'Reverse the nodes from position `left` to position `right`. Here: `1 → 2 → 3 → 4 → 5` with `left = 2` and `right = 4`.',
  trap: 'The new front goes to `before.next`, not to `tail`. They’re the same node only at the first pull.',
  code: `def reverseBetween(head, left, right):
    dummy = before = ListNode(0, head)¤init
    for _ in range(left - 1):
        before = before.next¤walk
    tail = before.next¤walk
    for _ in range(right - left):
        moved = tail.next¤take
        tail.next = moved.next¤around
        moved.next = before.next¤front
        before.next = moved¤front
    return dummy.next¤done`, jump: 'Next pull ⏭',
  run(add) {
    let v = ['D', 1, 2, 3, 4, 5]; let b = 0, t = -1, pulls = 0;
    const m = () => panel('🪝', 'Pulls', chips([['done', pulls], ['needed', 2]]));
    const view = (o = {}) => chain(v, { room: 30, ptr: { before: b, tail: t }, cls: i => i === b ? 'a' : i === t ? 'b' : i === o.p ? 'now' : i > b && i < t ? 'hit' : '', ...o });
    add('init', 'A dummy goes in front, in case the part starts at the first node.', view(), m());
    b = 1; t = 2; add('walk', 'Walk to the node **before** the part. It will stay here the whole time. `tail` is the first node of the part.', view(), m(), { g: 1 });
    for (; pulls < 2;) {
      const p = t + 1, x = v[p], front = v[b + 1], nx = seq(6);
      add('take', `The node behind \`tail\` is the **${x}**. That’s the one to pull.`, view({ p }), m(), { g: 1 });
      nx[t] = p + 1; add('around', `First, \`tail\` points **around** it, at the ${v[p + 1]}. Nothing gets lost, because we’re holding the ${x}.`, view({ p, next: nx, hot: [t] }), m());
      v.splice(p, 1); v.splice(b + 1, 0, x); t++; pulls++;
      add('front', `Now the ${x} points at the ${front}, and \`before\` points at the ${x}. It’s **in front**, and the list is whole again.`, view({ hot: [b, b + 1] }), m());
    }
    v.shift(); b = t = -9; add('done', `Two pulls, and the part is reversed: **${v.join(' → ')}**. 🎉`, chain(v, { room: 30, cls: i => i > 0 && i < 4 ? 'hit' : '', ptr: {} }), m(), { win: 1 });
    return v;
  }, expect: [1, 4, 3, 2, 5],
  quiz: [['The part has 6 nodes. How many pulls do you need?', ['Six', 'Five', 'Three'], 1, 'The old first node never gets pulled. It drifts to the end by itself.'],
    ['Which node is `tail` when everything is done?', ['The one that used to be first in the part', 'The one that used to be last in the part', 'The first node after the part'], 0, 'It started in front, and every pull pushed it one place further back.']],
  practice: [[24, 'Swap Nodes in Pairs', 'swap-nodes-in-pairs', 'Medium'], [206, 'Reverse Linked List', 'reverse-linked-list', 'Easy'], [1669, 'Merge In Between Linked Lists', 'merge-in-between-linked-lists', 'Medium']],
},
{
  id: 'count-then-flip', emoji: '🥁', name: 'Count first, then flip', group: 'Move the arrows',
  signal: 'Groups that may be cut short at the end', lc: [2074, 'Reverse Nodes in Even Length Groups', 'reverse-nodes-in-even-length-groups', 'Medium'],
  idea: ['A list won’t tell you how long it is. So the last group is always a surprise: you wanted four nodes, but only two are left.',
    'Don’t start flipping and hope for the best. **Send a scout** ahead to count the group. Then decide, with the real length in your hand.',
    'If the group has to be flipped, use the pulls from the last lesson. You stand on `before` anyway. Then step to the end of the group, which is the `before` of the next one.'],
  hold: 'The node before the current group.', arrows: 'Those inside a group, and the two at its borders.', why: 'The scout finds the true length before anything changes.', cost: 'O(n) time and O(1) space. Every node is visited at most twice.',
  problem: 'The groups have 1, 2, 3, 4, … nodes, and the last one takes what’s left. Reverse every group with an **even** length. Here: `1 → 2 → … → 8`.',
  trap: 'The last group is judged by its **real** length. Here it should have had 4 nodes, but it has 2. If it had 3, it would stay as it is.',
  code: `def reverseEvenLengthGroups(head):
    before, size = head, 2¤init
    while before.next:
        end, count = before, 0¤count
        while end.next and count < size:
            end = end.next¤count
            count += 1¤count
        if count % 2:
            before = end¤odd
        else:
            tail = before.next¤flip
            for _ in range(count - 1):
                moved = tail.next¤flip
                tail.next = moved.next¤flip
                moved.next = before.next¤flip
                before.next = moved¤flip
            before = tail¤flip
        size += 1
    return head¤done`, jump: 'Next group ⏭',
  run(add) {
    let v = range(1, 8), b = 0, size = 2; const ok = new Set([0]), log = [['1', 'odd']];
    const m = () => panel('🥁', 'Groups so far, by real length', chips(log));
    const view = (on = [], end = -1, c = 'now') => chain(v, { ptr: { before: b, end }, cls: i => on.includes(i) ? c : ok.has(i) ? 'dim' : '' });
    add('init', 'The first group has one node, so there’s nothing to flip. `before` starts there, and the next group should have **2**.', view(), m());
    while (b < 7) {
      const e = Math.min(b + size, 7), n = e - b, on = range(b + 1, e);
      add('count', n < size ? `The scout wanted ${size} nodes but found only **${n}**. That’s the real length.` : `The scout counts **${n}** nodes. The group is complete.`, view(on, e), m(), { g: 1 });
      log.push([n, n % 2 ? 'odd' : 'even', n % 2 ? '' : 'g2']);
      if (!(n % 2)) { v.splice(b + 1, n, ...v.slice(b + 1, e + 1).reverse()); }
      on.forEach(i => ok.add(i)); b = e;
      if (n % 2) add('odd', `${n} is odd. **Leave it alone** and step to its end.`, view(on, -1, 'a'), m());
      else add('flip', `${n} is even. Pull ${s1(n - 1, 'node')} to the front, and the group is **reversed**.`, view(on, -1, 'hit'), m());
      size++;
    }
    add('done', `The result: **${v.join(' → ')}**. 🎉`, chain(v, { ptr: {}, cls: i => [1, 2, 6, 7].includes(i) ? 'hit' : '' }), m(), { win: 1 });
    return v;
  }, expect: [1, 3, 2, 4, 5, 6, 8, 7],
  quiz: [['The list has 9 nodes. What happens to the last group?', ['It has 3 nodes and stays as it is', 'It has 4 nodes, so it gets reversed', 'It has 3 nodes and gets reversed'], 0, '1 + 2 + 3 = 6, so three nodes are left. The group wanted 4, but 3 is what counts.'],
    ['In Reverse Nodes in k-Group (LC 25), what does the scout prevent?', ['Reversing the same group more than once', 'Losing the head of the list on the way', 'Reversing a group that’s too short'], 2, 'There, a short last group must stay as it is. The scout finds out before you touch it.']],
  practice: [[25, 'Reverse Nodes in k-Group', 'reverse-nodes-in-k-group', 'Hard'], [2181, 'Merge Nodes in Between Zeros', 'merge-nodes-in-between-zeros', 'Medium'], [541, 'Reverse String II', 'reverse-string-ii', 'Easy']],
},
{
  id: 'two-ropes', emoji: '🪢', name: 'Sort them onto two ropes', group: 'Move the arrows',
  signal: 'Split a list by a rule, but keep the order', lc: [86, 'Partition List', 'partition-list', 'Medium'],
  idea: ['Moving nodes around inside one list is fiddly. So don’t. Start **two new lists**, each with its own dummy, and walk through the old one once.',
    'Every node gets tied to the end of one rope or the other. No new nodes are made. You only change arrows, so it still takes O(1) extra space.',
    'At the end, tie the first rope to the second. Nodes keep their order, because you only ever add at the end.'],
  hold: 'The two dummies, and the end of each rope.', arrows: 'The arrow at the end of a rope, once per node.', why: 'Each rope gets its nodes in their old order.', cost: 'O(n) time and O(1) space.',
  problem: 'Put all nodes smaller than `x` in front of the others, and keep the order inside both parts. Here: `1 → 4 → 3 → 2 → 5 → 2` with `x = 3`.',
  trap: 'Close the second rope with `None`. Its last node still has its **old arrow**, and that can point back into the first rope. Then your list is a loop.',
  code: `def partition(head, x):
    small = small_end = ListNode()¤init
    large = large_end = ListNode()¤init
    while head:
        if head.val < x:
            small_end.next = head¤small
            small_end = head¤small
        else:
            large_end.next = head¤large
            large_end = head¤large
        head = head.next
    large_end.next = None¤close
    small_end.next = large.next¤tie
    return small.next¤done`,
  run(add) {
    const v = [1, 4, 3, 2, 5, 2], A = ['D'], B = ['D'];
    const fill = r => r.concat(Array(5 - r.length).fill(''));
    const view = (h, o = {}) => chain(v, { label: 'The old list', ptr: { head: h }, tone: 2, cls: i => i < h || h < 0 ? 'dim' : i === h ? 'now' : '' })
      + chain(fill(A), { label: 'Rope 1: smaller than 3', next: A.map((_, i) => i < A.length - 1 ? i + 1 : undefined), cls: i => i ? 'a' : '', hot: o.a ? [A.length - 2] : [] })
      + chain(fill(B), { label: 'Rope 2: the others', next: B.map((_, i) => i < B.length - 1 ? i + 1 : o.end ? null : undefined), cls: i => i ? 'b' : '', hot: o.b ? [B.length - 2] : o.end ? [B.length - 1] : [] });
    const m = () => panel('🪢', 'The ends of the ropes', chips([['small_end', A.at(-1)], ['large_end', B.at(-1)]]));
    add('init', 'Two ropes, each with a **dummy** to tie the first node to.', view(0), m());
    v.forEach((x, i) => { const s = x < 3; (s ? A : B).push(x); add(s ? 'small' : 'large', `${x} is ${s ? 'smaller than 3. Tie it to **rope 1**' : 'not smaller than 3. Tie it to **rope 2**'}.`, view(i, s ? { small_end: 1 } : { large_end: 1 }), m(), { g: 1 }); });
    add('close', 'The 5 still points at the old last node, the 2. **Cut that arrow**, or we’d get a loop.', view(-1, { end: 1 }), m(), { g: 1 });
    const out = [...A.slice(1), ...B.slice(1)];
    add('tie', 'Tie the end of rope 1 to the first real node of rope 2. The second dummy falls away.', chain(out, { label: 'One list again', hot: [2], cls: i => i < 3 ? 'a' : 'b' }), m(), { g: 1 });
    add('done', `The result: **${out.join(' → ')}**. Both parts kept their order. 🎉`, chain(out, { label: 'One list again', cls: () => 'hit' }), m(), { win: 1 });
    return out;
  }, expect: [1, 2, 2, 4, 3, 5],
  quiz: [['You forget `large_end.next = None`. When does it go wrong?', ['Always, for every list', 'When the old last node went to rope 1', 'When rope 2 is empty'], 1, 'Then the end of rope 2 still points at a node of rope 1. If the last node is on rope 2, it already points at `None`.'],
    ['How would you sort a list that holds only 0, 1 and 2?', ['Swap neighbors until the whole list is sorted', 'Use three ropes and tie them together', 'Reverse it once for each number'], 1, 'One rope per number, one pass, no comparisons. Two ropes were just the smallest case.']],
  practice: [[328, 'Odd Even Linked List', 'odd-even-linked-list', 'Medium'], [2161, 'Partition Array According to Given Pivot', 'partition-array-according-to-given-pivot', 'Medium'], [21, 'Merge Two Sorted Lists', 'merge-two-sorted-lists', 'Easy']],
},
{
  id: 'close-the-ring', emoji: '💍', name: 'Close the ring, then cut', group: 'Move the arrows',
  signal: 'Rotate, or start somewhere else', lc: [61, 'Rotate List', 'rotate-list', 'Medium'],
  idea: ['Rotating by one means taking the last node and moving it to the front. Doing that `k` times is slow, and `k` can be two billion.',
    'Look at it differently. If you **tie the end to the start**, you get a ring, and a ring has no first node. All rotations are the same ring. They’re just cut open at different places.',
    'So close the ring, walk to the right place, and cut once. After `length` rotations you’re back where you began, so only `k % length` counts.'],
  hold: 'The tail and the length.', arrows: 'Two: one closes the ring, and one cuts it.', why: 'Rotating a ring changes nothing but where you start.', cost: 'O(n) time and O(1) space, however large `k` is.',
  problem: 'Rotate the list to the right by `k` places. Here: `1 → 2 → 3 → 4 → 5` with `k = 12`.',
  trap: 'You need the **new tail**, one node before the new head. From the old tail, that’s `length − k % length` steps.',
  code: `def rotateRight(head, k):
    if not head:
        return None
    tail, length = head, 1¤init
    while tail.next:
        tail = tail.next¤count
        length += 1¤count
    tail.next = head¤ring
    for _ in range(length - k % length):
        tail = tail.next¤walk
    head = tail.next¤cut
    tail.next = None¤cut
    return head¤done`, jump: 'Next big move ⏭',
  run(add) {
    const v = [1, 2, 3, 4, 5], nx = seq(5); let t = 0, n = 1, left = '–';
    const view = (o = {}) => chain(v, { next: nx, room: 40, ptr: { tail: t, ...o.p }, cls: i => i === t ? 'a' : i === o.p?.head ? 'hit' : '', hot: o.hot });
    const m = () => panel('💍', 'Counting', chips([['length', n], ['12 % 5', n === 5 ? 2 : '?'], ['steps left', left]]));
    add('init', 'Start with one node counted.', view(), m());
    while (nx[t] !== null) { t = nx[t]; n++; add('count', `Node number **${n}**.${n === 5 ? ' That’s the end, so the length is 5.' : ''}`, view(), m()); }
    nx[4] = 0; left = 3; add('ring', 'Tie the end to the start. Now it’s a **ring**. Rotating by 12 is the same as by 12 % 5 = **2**.', view({ hot: [4] }), m(), { g: 1 });
    while (left) { t = nx[t]; left--; add('walk', left ? `One step along the ring. ${left} to go.` : 'We’re on the **new tail**. Two nodes come after it, and they will be in front.', view(), m(), { g: left === 0 }); }
    const h = nx[t]; nx[t] = null; add('cut', `The next node, **${v[h]}**, is the new head. Then cut the ring right here.`, view({ hot: [t], p: { head: h } }), m(), { g: 1 });
    const out = []; for (let i = h; i !== null; i = nx[i]) out.push(v[i]);
    add('done', `Read it from the new head: **${out.join(' → ')}**. 🎉`, chain(out, { room: 40, cls: () => 'hit', ptr: {} }), m(), { win: 1 });
    return out;
  }, expect: [4, 5, 1, 2, 3],
  quiz: [['The list has 5 nodes, and `k = 10`. What happens?', ['The list gets rotated ten times, node by node', 'The code divides by zero', 'The ring is cut where it was closed'], 2, '`10 % 5` is 0, so you walk 5 steps, once around, and cut at the old tail.'],
    ['How do you rotate to the **left** by `k` instead?', ['Reverse the list first, then rotate it to the right', 'Close the ring at the third node, not at the head', 'Walk only `k % length` steps from the old tail'], 2, 'The first `k` nodes go to the back, so the k-th node is the new tail.']],
  practice: [[189, 'Rotate Array', 'rotate-array', 'Medium'], [1823, 'Find the Winner of the Circular Game', 'find-the-winner-of-the-circular-game', 'Medium'], [2674, 'Split a Circular Linked List', 'split-a-circular-linked-list', 'Medium', 1], [708, 'Insert into a Sorted Circular Linked List', 'insert-into-a-sorted-circular-linked-list', 'Medium', 1]],
},
{
  id: 'become-your-neighbor', emoji: '🥸', name: 'Become your neighbor', group: 'Move the arrows',
  signal: 'You can’t reach the node before', lc: [237, 'Delete Node in a Linked List', 'delete-node-in-a-linked-list', 'Medium'],
  idea: ['You have to delete a node, but nobody gives you the head. You can’t go back, so you can’t reach the arrow that points at this node.',
    'But nobody said it has to be **this box** that disappears. Copy the value of the next node into yours. Now two boxes hold the same value, and one of them is the next one. That one you **can** remove.',
    'It’s a disguise: you become your neighbor, and then your neighbor vanishes. From the outside, the list looks exactly right.'],
  hold: 'Only the node itself.', arrows: 'Yours. It jumps over the neighbor.', why: 'A list is its sequence of values. Which box holds which value doesn’t matter.', cost: 'O(1) time and space.',
  problem: 'You get only the node to delete, not the head. It’s never the last node. Here: `4 → 5 → 1 → 9`, and `node` is the 5.',
  trap: 'This fails for the **last** node, because there’s no neighbor to become. And if other code still holds the neighbor, that code now has a node outside the list.',
  code: `def deleteNode(node):¤init
    node.val = node.next.val¤copy
    node.next = node.next.next¤skip`, jump: 'Next step ⏭',
  run(add) {
    const v = [4, 5, 1, 9], nx = seq(4); const m = (a, b) => panel('🥸', 'What can we reach from here?', chips([['node before', 'no', 'miss'], ['node', a], ['node.next', b]]));
    const view = o => chain(v, { next: nx, room: 30, ptr: { node: 1 }, ...o });
    add('init', 'We’re on the 5. The arrow that points at it belongs to the 4, and we **can’t get there**.', view({ cls: i => i === 1 ? 'now' : i === 0 ? 'dim' : '' }), m(5, 1));
    v[1] = 1; add('copy', 'Copy the neighbor’s value. The 5 is gone already, but now there are **two 1s**.', view({ cls: i => i === 1 ? 'now' : i === 2 ? 'b' : i ? '' : 'dim' }), m(1, 1), { g: 1 });
    nx[1] = 3; add('skip', 'Point **around the neighbor**. That’s an arrow we do have.', view({ hot: [1], cls: i => i === 1 ? 'now' : i === 2 ? 'off' : i ? '' : 'dim' }), m(1, 9), { g: 1 });
    add('skip', 'From the outside, the list is now **4 → 1 → 9**. Nobody can tell which box we threw away. 🎉', chain([4, 1, 9], { room: 30, ptr: {}, cls: () => 'hit' }), m(1, 9), { win: 1 });
    return [4, 1, 9];
  }, expect: [4, 1, 9],
  quiz: [['You want to insert a value **before** a node, without the head. How?', ['It can’t be done without going through the list', 'Insert after it, then swap the two values', 'Reverse the list from here on'], 1, 'Same disguise, the other way round. The box comes after, but the value comes before.'],
    ['Why can’t you just set `node = None`?', ['It only forgets your own variable', 'It deletes the whole rest of the list', 'It’s slower than changing two fields'], 0, 'The 4 still points at the same box. A name is not the node.']],
  practice: [[380, 'Insert Delete GetRandom O(1)', 'insert-delete-getrandom-o1', 'Medium'], [381, 'Insert Delete GetRandom O(1) - Duplicates allowed', 'insert-delete-getrandom-o1-duplicates-allowed', 'Hard'], [27, 'Remove Element', 'remove-element', 'Easy']],
},
// ------------------------------------------------------------------ measure first
{
  id: 'stop-one-early', emoji: '🛑', name: 'Stop one node early', group: 'Measure first',
  signal: 'Remove or cut at the middle', lc: [2095, 'Delete the Middle Node of a Linked List', 'delete-the-middle-node-of-a-linked-list', 'Medium'],
  idea: ['Slow and fast find the middle in one pass. But to **delete** the middle, standing on it is too late. You need the node before it.',
    'You could drag a third pointer along. Or you could give `slow` a **later start**: put it on a dummy, one place behind. Everything else stays the same, and it ends one node earlier.',
    'This works for every target. First find the pointer that lands **on** the node. Then start it one step behind, and it lands **before** it.'],
  hold: '`slow` on a dummy, `fast` on the head.', arrows: 'One: `slow` points around the middle.', why: 'Both pointers move as before, so `slow` is always exactly one node behind.', cost: 'O(n) time and O(1) space, in one pass.',
  problem: 'Delete the middle node. With `n` nodes, that’s the one at index `n // 2`. Here: `1 → 3 → 4 → 7 → 1 → 2`.',
  trap: 'With a single node, the middle is the head itself. The dummy handles it. Without one, `slow.next.next` crashes.',
  code: `def deleteMiddle(head):
    dummy = slow = ListNode(0, head)¤init
    fast = head¤init
    while fast and fast.next:
        slow = slow.next¤move
        fast = fast.next.next¤move
    slow.next = slow.next.next¤cut
    return dummy.next¤done`, jump: 'Next step ⏭',
  run(add) {
    const v = ['D', 1, 3, 4, 7, 1, 2], nx = seq(7); let s = 0, f = 1, r = 0;
    const view = (o = {}) => chain(v, { next: nx, room: 30, ptr: { slow: s, fast: f }, cls: i => i === o.off ? 'off' : i === s ? 'a' : i === f ? 'b' : '', ...o });
    const m = () => panel('🛑', 'Steps taken', chips([['slow', r], ['fast', 2 * r]]));
    add('init', '`fast` starts at the head, as always. `slow` starts on the **dummy**, one place behind.', view(), m());
    while (f < 7 && f + 1 < 7) { s++; f += 2; r++; add('move', f > 6 ? 'Another round, and `fast` has run off the end. **Stop.**' : `\`slow\` takes one step, \`fast\` takes two.`, view(), m(), { g: 1 }); }
    const x = s + 1; nx[s] = x + 1; add('cut', `\`slow\` is on the ${v[s]}, right **before** the middle. Point it around the **${v[x]}**.`, view({ off: x, hot: [s] }), m(), { g: 1 });
    const out = v.filter((_, i) => i && i !== x); add('done', `The middle is gone: **${out.join(' → ')}**. 🎉`, chain(out, { room: 30, ptr: {}, cls: () => 'hit' }), m(), { win: 1 });
    return out;
  }, expect: [1, 3, 4, 1, 2],
  quiz: [['`slow` starts on the dummy, and the list has 5 nodes. Where does it stop?', ['On the third node', 'On the first node', 'On the second node'], 2, 'The middle is the third node (index 2). One place before it is the second.'],
    ['How do you cut a list into two halves, for example for sorting?', ['Stop before the middle and cut there', 'Stop on the middle and delete that node', 'Copy half of the nodes into a new list'], 0, 'Save `slow.next` first, because it’s the head of the second half.']],
  practice: [[876, 'Middle of the Linked List', 'middle-of-the-linked-list', 'Easy'], [2130, 'Maximum Twin Sum of a Linked List', 'maximum-twin-sum-of-a-linked-list', 'Medium'], [143, 'Reorder List', 'reorder-list', 'Medium']],
},
{
  id: 'keep-the-distance', emoji: '🐕', name: 'Keep the distance', group: 'Measure first',
  signal: 'The k-th node from the end', lc: [1721, 'Swapping Nodes in a Linked List', 'swapping-nodes-in-a-linked-list', 'Medium'],
  idea: ['The second node from the end is hard to find, because you only know where the end is once you’re there. And then you can’t go back.',
    'So let someone run ahead. If `lead` is `k − 1` nodes in front of you, and you both walk at the same speed, the **distance never changes**. When `lead` stands on the last node, you’re on the k-th from the end.',
    'It’s like a dog on a stiff leash. The dog finds the wall, and you’re exactly one leash length behind. In this problem, the head start even gives you the k-th node from the **front** for free.'],
  hold: 'Two walkers with a fixed distance.', arrows: 'None. We only swap two values.', why: 'Both move one node per step, so the distance stays the same.', cost: 'O(n) time and O(1) space, in one pass.',
  problem: 'Swap the values of the k-th node from the front and the k-th node from the end. Here: `1 → 2 → 3 → 4 → 5 → 6` with `k = 2`.',
  trap: 'Off by one! Decide where `lead` should stop: **on** the last node or **behind** it. Then test with `k = 1`, which must give the last node.',
  code: `def swapNodes(head, k):
    first = head¤init
    for _ in range(k - 1):
        first = first.next¤walk
    lead, last = first, head¤start
    while lead.next:
        lead = lead.next¤both
        last = last.next¤both
    first.val, last.val = last.val, first.val¤swap
    return head¤done`, jump: 'Next step ⏭',
  run(add) {
    const v = range(1, 6); let f = 0, l = -1, a = -1;
    const view = c => chain(v, { ptr: { first: f, lead: l, last: a }, cls: c || (i => i === a ? 'now' : i === l ? 'b' : i === f ? 'a' : '') });
    const m = () => panel('🐕', 'The leash', chips([['distance', l < 0 ? '–' : l - a], ['needed', 1]]));
    add('init', 'With k = 2, `first` needs one step from the head.', view(), m());
    f = 1; add('walk', '`first` is on the **2nd node from the front**. Half of the job is done.', view(), m(), { g: 1 });
    l = 1; a = 0; add('start', '`lead` goes on from here, and `last` starts at the head. The distance is k − 1 = **1**.', view(), m(), { g: 1 });
    while (l < 5) { l++; a++; add('both', l === 5 ? '`lead` is on the last node. So `last` is on the **2nd node from the end**.' : 'Both take a step. The distance is still 1.', view(), m(), { g: 1 }); }
    [v[f], v[a]] = [v[a], v[f]]; add('swap', `Swap the two values, ${v[a]} and ${v[f]}. The boxes and arrows stay where they are.`, view(i => i === f || i === a ? 'now' : ''), m(), { g: 1 });
    add('done', `The result: **${v.join(' → ')}**. 🎉`, chain(v, { ptr: {}, cls: i => i === 1 || i === 4 ? 'hit' : '' }), m(), { win: 1 });
    return v;
  }, expect: [1, 5, 3, 4, 2, 6],
  quiz: [['You want to **remove** the k-th node from the end (LC 19). What changes?', ['The distance gets one larger', 'Both pointers walk at different speeds', 'You have to go through the list twice'], 0, 'You need the node before the target, so you stay one step further behind.'],
    ['The list has `n` nodes. How many steps do the two walkers take **together**, as a pair?', ['`n`', '`n − k`', '`n − k + 1`'], 1, '`lead` starts on node k and stops on node n. That’s n − k steps.']],
  practice: [[19, 'Remove Nth Node From End of List', 'remove-nth-node-from-end-of-list', 'Medium'], [219, 'Contains Duplicate II', 'contains-duplicate-ii', 'Easy'], [1984, 'Minimum Difference Between Highest and Lowest of K Scores', 'minimum-difference-between-highest-and-lowest-of-k-scores', 'Easy']],
},
{
  id: 'fair-pieces', emoji: '🍰', name: 'Cut fair pieces', group: 'Measure first',
  signal: 'Split into k parts of almost equal size', lc: [725, 'Split Linked List in Parts', 'split-linked-list-in-parts', 'Medium'],
  idea: ['Sometimes one pass isn’t worth the headache. **Two passes are still O(n)**. So count the nodes first, and then you know everything.',
    'Divide `length` by `k`. The quotient is the size every piece gets at least. The remainder says how many pieces get **one extra**. Give the extras to the first pieces, and all sizes differ by at most 1.',
    'Then walk to the end of each piece and cut. Before you cut, remember what comes next, or the rest of the cake falls on the floor.'],
  hold: 'The node where the next piece begins.', arrows: 'One cut at the end of every piece.', why: '`k` pieces of `size`, plus `extra` single nodes, are exactly `length`.', cost: 'O(n + k) time, and O(k) space for the answer.',
  problem: 'Split the list into `k` parts. Sizes may differ by at most 1, and larger parts come first. Here: `1 → 2 → … → 7` with `k = 3`.',
  trap: 'If `k` is larger than `length`, some parts are empty. So check `if node` before you walk or cut.',
  code: `def splitListToParts(head, k):
    length, node = 0, head
    while node:
        length += 1¤count
        node = node.next¤count
    size, extra = divmod(length, k)¤divide
    parts, node = [], head
    for i in range(k):
        parts.append(node)¤start
        piece = size + 1 if i < extra else size
        for _ in range(piece - 1):
            if node:¤walk
                node = node.next¤walk
        if node:
            rest = node.next¤cut
            node.next = None¤cut
            node = rest¤cut
    return parts¤done`, jump: 'Next piece ⏭',
  run(add) {
    const v = range(1, 7), nx = seq(7), of = {}, parts = []; let node = 0;
    const view = (hot = []) => chain(v, { next: nx, hot, ptr: { node }, cls: i => i === node ? 'now' : ['a', 'b', 'hit'][of[i]] || '' });
    const m = (a = '?', b = '?') => panel('🍰', 'The plan', chips([['nodes', 7], ['each part', a], ['get one extra', b]]));
    node = -1; add('count', 'First pass: count. There are **7** nodes.', view(), m());
    add('divide', '7 ÷ 3 is **2**, with **1** left over. So every part gets 2 nodes, and the first one gets 1 extra.', view(), m(2, 1), { g: 1 });
    node = 0;
    range(0, 2).forEach(p => {
      const s = 2 + (p < 1); of[node] = p; const from = node;
      add('start', `Part ${p + 1} begins at the **${v[node]}** and gets **${s}** nodes.`, view(), m(2, 1), { g: 1 });
      for (let j = 1; j < s; j++) { node++; of[node] = p; add('walk', j === s - 1 ? `The ${v[node]} is the end of this part.` : 'Walk along the part.', view(), m(2, 1)); }
      const e = node; nx[e] = null; parts.push(v.slice(from, e + 1)); node = e < 6 ? e + 1 : -1;
      add('cut', node < 0 ? 'The last part ends where the list ends. Nothing left to cut.' : `Remember the ${v[node]}, then **cut**.`, view([e]), m(2, 1));
    });
    add('done', `Three parts: **${parts.map(p => p.join(' → ')).join('**, **')}**. 🎉`, view(), m(2, 1), { win: 1 });
    return parts;
  }, expect: [[1, 2, 3], [4, 5], [6, 7]],
  quiz: [['You split 11 nodes into 4 parts. What are the sizes?', ['4, 3, 2, 2', '3, 3, 3, 2', '3, 3, 2, 3'], 1, '11 ÷ 4 is 2 with 3 left over, so the first three parts get one extra.'],
    ['What does `node.next, node = None, node.next` do?', ['It cuts, but the rest of the list is lost', 'It changes two arrows of the same node at once', 'It cuts, then steps to the old next node'], 2, 'Python reads the whole right side first. So the old next node is safe before the arrow changes.']],
  practice: [[2058, 'Find the Minimum and Maximum Number of Nodes Between Critical Points', 'find-the-minimum-and-maximum-number-of-nodes-between-critical-points', 'Medium'], [1290, 'Convert Binary Number in a Linked List to Integer', 'convert-binary-number-in-a-linked-list-to-integer', 'Easy'], [1474, 'Delete N Nodes After M Nodes of a Linked List', 'delete-n-nodes-after-m-nodes-of-a-linked-list', 'Easy', 1]],
},
{
  id: 'cut-and-merge', emoji: '🧵', name: 'Cut in half, merge back', group: 'Measure first',
  signal: 'Sort a list in O(n log n)', lc: [148, 'Sort List', 'sort-list', 'Medium'],
  idea: ['Quicksort and heapsort like to jump to any position. A list can’t jump. But it’s perfect at one thing: **walking two lists side by side**.',
    'That’s all merge sort needs. Find the middle, cut, sort both halves, and merge them with a dummy. A half with one node is already sorted.',
    'And merging gets **cheaper** than with arrays. You don’t copy anything to a second array. You just change arrows, so the merge needs no extra space.'],
  hold: 'The heads of the two halves.', arrows: 'One cut per split, then one arrow per node in every merge.', why: 'The smallest node left is always at the front of one of the halves.', cost: 'O(n log n) time, and O(log n) space for the calls.',
  problem: 'Sort the list. Here: `4 → 2 → 6 → 1 → 5 → 3`.',
  trap: 'Start `fast` at `head.next`. If both start at the head, two nodes get split into 2 and 0, and the recursion never ends.',
  code: `def sortList(head):
    if not head or not head.next:
        return head
    slow, fast = head, head.next¤cut
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next¤cut
    middle = slow.next¤cut
    slow.next = None¤cut
    left, right = sortList(head), sortList(middle)
    dummy = tail = ListNode()¤merge
    while left and right:
        if left.val <= right.val:¤merge
            tail.next = left¤merge
            left = left.next¤merge
        else:¤merge
            tail.next = right¤merge
            right = right.next¤merge
        tail = tail.next¤merge
    tail.next = left or right¤merge
    return dummy.next¤done`, jump: 'Next merge ⏭',
  run(add) {
    const v = [4, 2, 6, 1, 5, 3], cuts = new Set(); let depth = 0;
    const view = c => chain(v, { next: v.map((_, i) => i === 5 || cuts.has(i) ? null : i + 1), cls: c });
    const m = () => { const p = [[]]; v.forEach((x, i) => { p.at(-1).push(x); if (cuts.has(i)) p.push([]); }); return panel('🧵', 'Pieces on the table', chips(p.map(q => [q.join(' ')]))); };
    const list = a => a.join(' → ');
    add('cut', 'One long list. We’ll cut it down to single nodes, then merge.', view(() => ''), m());
    (function sort(l, r) {
      const n = r - l; if (n < 2) return; let s = 0, f = 1; while (f < n && f + 1 < n) { s++; f += 2; }
      const k = l + s; cuts.add(k);
      add('cut', `Cut **${list(v.slice(l, r))}** behind the ${v[k]}, where \`slow\` stops.`, view(i => i < l || i >= r ? 'dim' : i <= k ? 'a' : 'b'), m());
      sort(l, k + 1); sort(k + 1, r);
      const a = v.slice(l, k + 1), b = v.slice(k + 1, r); v.splice(l, n, ...[...a, ...b].sort((x, y) => x - y)); cuts.delete(k);
      add('merge', `Merge **${list(a)}** and **${list(b)}**: always take the smaller front node.`, view(i => i < l || i >= r ? 'dim' : 'hit'), m(), { g: 1 });
    })(0, 6);
    add('done', `Sorted: **${list(v)}**. 🎉`, view(() => 'hit'), m(), { win: 1 });
    return v;
  }, expect: [1, 2, 3, 4, 5, 6],
  quiz: [['Two halves with 4 nodes each. How many comparisons does the merge need at most?', ['7', '8', '16'], 0, 'Each comparison places one node, and the last node goes in without one.'],
    ['How can you get rid of the O(log n) space too?', ['Use quicksort, which works in place on lists too', 'Merge pieces of size 1, 2, 4, … with loops', 'Copy the values into an array first'], 1, 'Bottom-up merge sort needs no recursion. It’s more code, and the follow-up question asks for it.']],
  practice: [[147, 'Insertion Sort List', 'insertion-sort-list', 'Medium'], [23, 'Merge k Sorted Lists', 'merge-k-sorted-lists', 'Hard'], [912, 'Sort an Array', 'sort-an-array', 'Medium']],
},
{
  id: 'list-sets-the-pace', emoji: '🌱', name: 'Let the list set the pace', group: 'Measure first',
  signal: 'Build a balanced tree from a sorted list', lc: [109, 'Convert Sorted List to Binary Search Tree', 'convert-sorted-list-to-binary-search-tree', 'Medium'],
  idea: ['With an array, you’d take the middle as the root. In a list, finding the middle costs a walk, and you’d pay for it again at every level.',
    'Turn it around. In a search tree, reading **left, root, right** gives the sorted order. That’s the order the list already has. So build the tree in that order, and take the **next node of the list** whenever you need a value.',
    'You only have to know the sizes. “Build me a tree with 3 nodes” builds its left part first, takes one node for itself, and then builds the right part. The list pointer moves on, one node at a time, and is always in the right place.'],
  hold: 'One pointer into the list, shared by all calls.', arrows: 'None. The list is only read.', why: 'Left, root, right is exactly the order of the list.', cost: 'O(n) time, and O(log n) space for the calls.',
  problem: 'Turn the sorted list into a search tree in which both sides of every node are about equally deep. Here: `1 → 2 → 4 → 6 → 7 → 9`.',
  trap: 'Build the left part **before** you take the root’s value. In the other order, the root gets the smallest number.',
  code: `def sortedListToBST(head):
    length, node = 0, head
    while node:
        length += 1¤count
        node = node.next¤count
    def build(size):
        nonlocal head
        if size == 0:
            return None
        left = build(size // 2)¤left
        root = TreeNode(head.val, left)¤take
        head = head.next¤take
        root.right = build(size - size // 2 - 1)¤right
        return root
    return build(length)¤done`, jump: 'Next node ⏭',
  run(add) {
    const v = [1, 2, 4, 6, 7, 9], T = []; let h = 0;
    const tree = () => `<div class="tree" style="--n:6;--d:3"><svg viewBox="0 0 6 3" preserveAspectRatio="none" aria-hidden="true">${T.filter(t => t.up).map(t => `<path d="M${t.x + .5} ${t.d + .5}L${t.up.x + .5} ${t.up.d + .5}"/>`).join('')}</svg>${T.map(t => `<div class="cell ${t.c}" style="grid-area:${t.d + 1}/${t.x + 1}">${t.v ?? '?'}</div>`).join('')}</div>`;
    const view = () => chain(v, { ptr: { head: h < 6 ? h : -1 }, cls: i => i < h ? 'dim' : i === h ? 'a' : '' }) + tree();
    const m = () => panel('🌱', 'Trees we still owe', chips(T.filter(t => t.v === undefined).map(t => ['size', t.size]), 'None. All paid'));
    add('count', 'Count the nodes: **6**. The sizes tell us the shape of the tree.', view(), m());
    (function build(size, x, d, up, tag) { // x: how many list nodes come before this tree
      if (!size) return; const l = size >> 1, t = { x: x + l, d, up, size, c: 'ghost' }; T.push(t);
      add(tag, `${up ? 'Now build' : 'Build'} a tree with **${s1(size, 'node')}**.${l ? ` First its left part, with ${l}.` : ' It has no left part.'}`, view(), m());
      build(l, x, d + 1, t, 'left');
      t.v = v[h++]; t.c = 'now'; add('take', `The left part is ${l ? 'done' : 'empty'}. The list stands on the **${t.v}**, so that’s our root. Move the list on.`, view(), m(), { g: 1 }); t.c = 'hit';
      build(size - l - 1, x + l + 1, d + 1, t, 'right');
    })(6, 0, 0, null, 'done');
    add('done', 'Every node was visited once, in order. And the tree is **balanced**. 🎉', view(), m(), { win: 1 });
    return T.slice().sort((a, b) => a.d - b.d || a.x - b.x).map(t => t.v);
  }, expect: [6, 2, 9, 1, 4, 7],
  quiz: [['How long would it take if you searched the middle with slow and fast every time?', ['O(n)', 'O(n log n)', 'O(n²)'], 1, 'Every level of the tree walks over all n nodes again, and there are about log n levels.'],
    ['Why is `head` shared by all calls (`nonlocal`)?', ['Every call needs its own private copy of the whole list', 'Python can’t pass a node as an argument', 'The next call goes on where the last one stopped'], 2, 'The left part uses up some nodes. When it returns, the pointer must already stand on the root’s value.']],
  practice: [[108, 'Convert Sorted Array to Binary Search Tree', 'convert-sorted-array-to-binary-search-tree', 'Easy'], [1382, 'Balance a Binary Search Tree', 'balance-a-binary-search-tree', 'Medium'], [105, 'Construct Binary Tree from Preorder and Inorder Traversal', 'construct-binary-tree-from-preorder-and-inorder-traversal', 'Medium']],
},
// ------------------------------------------------------------------ start from the other end
{
  id: 'build-from-the-back', emoji: '🏗️', name: 'Build from the back', group: 'Start from the other end',
  signal: 'You need the last node first', lc: [445, 'Add Two Numbers II', 'add-two-numbers-ii', 'Medium'],
  idea: ['On paper you add from the right, because of the carry. But these lists start on the left. In the easy version (LC 2), the digits come in reverse, and now you see how kind that was.',
    'So go through each list once and put the digits on a **stack**. Popping gives you the last digit first.',
    'The second half of the trick is easy to miss. The digits of the answer also come out from right to left. So put each new node **in front** of the answer: `head = ListNode(digit, head)`. No reversing at the end.'],
  hold: 'Two stacks and the head of the answer.', arrows: 'Each new node points at the old head.', why: 'A stack turns the order around, and adding in front turns it back.', cost: 'O(n + m) time and space.',
  problem: 'Each list is a number, first digit first. Add them, and don’t change the lists. Here: `9 → 2 → 4 → 3` plus `8 → 6 → 4`.',
  trap: 'Keep going while there’s a **carry**, even if both stacks are empty. Otherwise 9243 + 864 loses its first digit.',
  code: `def addTwoNumbers(l1, l2):
    digits1, digits2 = [], []¤init
    while l1:¤init
        digits1.append(l1.val)¤init
        l1 = l1.next¤init
    while l2:¤init
        digits2.append(l2.val)¤init
        l2 = l2.next¤init
    head, carry = None, 0¤init
    while digits1 or digits2 or carry:
        carry += digits1.pop() if digits1 else 0¤add
        carry += digits2.pop() if digits2 else 0¤add
        head = ListNode(carry % 10, head)¤front
        carry //= 10¤front
    return head¤done`, jump: 'Next digit ⏭',
  run(add) {
    const A = ['', 9, 2, 4, 3], B = ['', '', 8, 6, 4], O = Array(5).fill(''); let c = 0;
    const nx = r => r.map((x, i) => x === '' ? undefined : i === 4 ? null : i + 1);
    const view = (p, hot) => chain(A, { label: 'First number', next: nx(A), cls: i => i === p ? 'a' : i > p ? 'dim' : '' }) + chain(B, { label: 'Second number', next: nx(B), cls: i => i === p ? 'b' : i > p ? 'dim' : '' }) + chain(O, { label: 'The answer, growing to the left', next: nx(O), hot: hot ? [p] : [], cls: i => i === p && hot ? 'now' : 'hit' });
    const st = r => r.filter(x => x !== '').join(' ') || 'empty', left = p => r => r.slice(0, Math.max(0, p + 1));
    const m = p => panel('🥞', 'The stacks (top on the right) and the carry', chips([['digits1', st(left(p)(A))], ['digits2', st(left(p)(B))], ['carry', c]]));
    add('init', 'Put the digits of both numbers on stacks. The **last** digits are now on top.', view(5), m(4));
    for (let i = 4; i >= 0; i--) {
      const x = A[i], y = B[i], old = c, s = (x || 0) + (y || 0) + c;
      const parts = [x, y].filter(q => q !== '').concat(old ? [`${old} (carry)`] : []);
      add('add', parts.length > 1 ? `Pop and add: ${parts.join(' + ')} = **${s}**.` : 'Both stacks are empty, but there’s still a **carry**. So we go on.', view(i), m(i - 1), { g: 1 });
      O[i] = s % 10; c = Math.floor(s / 10); add('front', `Write **${s % 10}** in front${c ? ', and carry the 1' : ''}.${i < 4 ? ' The new node points at the old head.' : ''}`, view(i, 1), m(i - 1));
    }
    add('done', `9243 + 864 = **${O.join('')}**. The list is already in the right order. 🎉`, view(-1), m(-1), { win: 1 });
    return O;
  }, expect: [1, 0, 1, 0, 7],
  quiz: [['What does `head = ListNode(x, head)` build from 1, 2, 3?', ['1 → 2 → 3', '3 → 2 → 1', '3 → 1 → 2'], 1, 'Each new node goes in front, so the last one comes first.'],
    ['The interviewer wants O(1) extra space, and you may change the lists. What now?', ['Use recursion instead of the two stacks', 'Reverse both lists, then add as in LC 2', 'Turn the lists into two integers and add them'], 1, 'Reverse, add, done. Recursion looks clever, but its call stack also takes O(n).']],
  practice: [[2, 'Add Two Numbers', 'add-two-numbers', 'Medium'], [67, 'Add Binary', 'add-binary', 'Easy'], [415, 'Add Strings', 'add-strings', 'Easy']],
},
{
  id: 'peek-ahead', emoji: '👀', name: 'Peek at the next one', group: 'Start from the other end',
  signal: 'The answer depends on the node after', lc: [2816, 'Double a Number Represented as a Linked List', 'double-a-number-represented-as-a-linked-list', 'Medium'],
  idea: ['Doubling a number also has a carry, and it comes from the right. So it looks like you need a stack or a reversal again. Before you do that, ask: **how far does the information really travel?**',
    'Double any digit and you get at most 18. Add a carry of 1, and it’s 19. So the carry is never more than 1. And whether it’s 1 depends only on the **next digit**: is it 5 or more? Digits further to the right can’t change that.',
    'So one peek is enough. Double your digit, look at the neighbor, and add 1 if it will overflow. One pass from left to right.'],
  hold: 'The current node and a look at the next.', arrows: 'None, except for one new node in front if the number gets longer.', why: 'A digit up to 4 gives at most 8 + 1 = 9, so a carry never travels through it.', cost: 'O(n) time and O(1) space.',
  problem: 'The list is a number, first digit first. Return it doubled. Here: `6 → 2 → 9 → 4 → 7`.',
  trap: 'Look at the next digit **before** it gets doubled. Going from left to right, that works out by itself.',
  code: `def doubleIt(head):
    if head.val > 4:
        head = ListNode(0, head)¤front
    node = head
    while node:
        node.val = node.val * 2 % 10¤double
        if node.next and node.next.val > 4:
            node.val += 1¤carry
        node = node.next
    return head¤done`, jump: 'Next digit ⏭',
  run(add) {
    const v = [0, 6, 2, 9, 4, 7], old = v.slice();
    const view = (n, peek = -1, done = n) => chain(v, { names: old.map((x, i) => i < done ? `was ${x}` : ''), ptr: { node: n, next: peek }, cls: i => i === n ? 'now' : i === peek ? 'b' : i < n ? 'hit' : '' });
    const m = (a, b) => panel('👀', 'This digit', chips([['2 × digit', a], ['next is 5 or more?', b]]));
    add('front', 'The first digit is 6, so the result gets longer. Put a **0** in front to catch the carry.', view(-1), m('–', '–'));
    for (let i = 0; i < 6; i++) {
      const d = 2 * v[i]; v[i] = d % 10; const p = i < 5 && old[i + 1] > 4;
      add('double', `2 × ${old[i]} = ${d}. ${d > 9 ? `Keep the last digit, **${d % 10}**. The 1 was already added on the left.` : `Write **${d}**.`}`, view(i, -1, i + 1), m(d, '–'), { g: 1 });
      if (p) { v[i]++; add('carry', `Peek: the next digit is **${old[i + 1]}**. Doubled, it will send a 1 over here. So this becomes **${v[i]}**.`, view(i, i + 1, i + 1), m(d, 'yes')); }
    }
    add('done', `2 × 62947 = **${v.join('')}**. One pass, no stack. 🎉`, view(6), m('–', '–'), { win: 1 });
    return v;
  }, expect: [1, 2, 5, 8, 9, 4],
  quiz: [['The next digit is 4, and the one after it is 9. Do you add 1?', ['Yes, the 9 overflows and pushes the 4 over', 'Only if this digit is 5 or more', 'No, 4 becomes 9 at most'], 2, '2 × 4 + 1 = 9. The carry from the 9 stops at the 4.'],
    ['Would one peek also be enough to add 1 to a number (LC 369)?', ['No, 1999 + 1 carries through all the nines', 'Yes, the carry is never more than 1', 'Yes, if you peek at two digits'], 0, 'There, a 9 passes the carry on. So find the last digit that isn’t a 9, and change everything after it.']],
  practice: [[66, 'Plus One', 'plus-one', 'Easy'], [989, 'Add to Array-Form of Integer', 'add-to-array-form-of-integer', 'Easy'], [369, 'Plus One Linked List', 'plus-one-linked-list', 'Medium', 1]],
},
{
  id: 'reverse-solve-reverse', emoji: '🪞', name: 'Reverse, solve, reverse', group: 'Start from the other end',
  signal: 'It would be easy from right to left', lc: [2487, 'Remove Nodes From Linked List', 'remove-nodes-from-linked-list', 'Medium'],
  idea: ['Is there a larger number somewhere to the right? From the left, you can’t know yet. From the right, it’s trivial: just remember the **largest so far**.',
    'You can’t walk a list backward. But you can **turn it around**. Reversing costs O(n) and no extra space, so it’s nearly free. Do the easy version, then turn the list back.',
    'Whenever a list problem feels hard, try reading it in a mirror. It replaces a stack or a recursion, and it needs no memory.'],
  hold: 'The largest node so far, which is also the last one kept.', arrows: 'All of them twice, plus one jump per removed node.', why: 'From the right, everything that matters has already been seen.', cost: 'O(n) time and O(1) space.',
  problem: 'Remove every node that has a **larger** value somewhere to its right. Here: `5 → 2 → 13 → 3 → 8`.',
  trap: 'Don’t forget the second reversal. And the very last node always stays, so the list never gets empty.',
  code: `def removeNodes(head):¤init
    def reverse(node):
        before = None
        while node:
            after = node.next
            node.next = before
            before = node
            node = after
        return before
    head = node = reverse(head)¤reverse
    while node.next:
        if node.next.val < node.val:
            node.next = node.next.next¤drop
        else:
            node = node.next¤keep
    return reverse(head)¤back`, jump: 'Next node ⏭',
  run(add) {
    const v = [5, 2, 13, 3, 8]; let nx = seq(5), n = -1; const off = new Set();
    const view = (o = {}) => chain(v, { next: nx, room: 34, ptr: { node: n }, cls: i => off.has(i) ? 'off' : i === n ? 'now' : i > n && n >= 0 ? 'hit' : '', ...o });
    const m = () => panel('🪞', 'Largest so far', chips(n < 0 ? [] : [['max', v[n]]]));
    add('init', 'From this side, the 5 can’t know that a 13 is coming.', view(), m());
    nx = [null, 0, 1, 2, 3]; n = 4; add('reverse', 'Turn every arrow around. Now we start at the **8**, and it’s the largest so far.', view({ hot: [1, 2, 3, 4] }), m(), { g: 1 });
    while (nx[n] !== null) {
      const x = nx[n];
      if (v[x] < v[n]) { off.add(x); nx[n] = nx[x]; if (nx[x] === null) nx[x] = undefined; add('drop', `The ${v[x]} is smaller than ${v[n]}, so in the old order a larger number comes after it. **Drop it.**`, view({ hot: [n] }), m(), { g: 1 }); }
      else { const o = v[n]; n = x; add('keep', `The **${v[x]}** isn’t smaller than ${o}. It stays, and it’s the new largest.`, view(), m(), { g: 1 }); }
    }
    const out = v.filter((_, i) => !off.has(i));
    add('back', `Turn the list back: **${out.join(' → ')}**. 🎉`, chain(out, { room: 34, ptr: {}, cls: () => 'hit' }), m(), { win: 1 });
    return out;
  }, expect: [13, 8],
  quiz: [['After the first loop, what do you know about the reversed list?', ['The values never go down', 'It has no two equal values', 'It’s half as long as before'], 0, 'Each kept node is at least as large as the one before. That’s a monotonic stack, stored in the list itself.'],
    ['When is reversing the list **not** a good idea?', ['When the list has more than a million nodes', 'When other code is still reading the list', 'When the values are negative'], 1, 'For a moment, all arrows are different. If the input must not change, use a stack.']],
  practice: [[1019, 'Next Greater Node In Linked List', 'next-greater-node-in-linked-list', 'Medium'], [234, 'Palindrome Linked List', 'palindrome-linked-list', 'Easy'], [1265, 'Print Immutable Linked List in Reverse', 'print-immutable-linked-list-in-reverse', 'Medium', 1]],
},
// ------------------------------------------------------------------ keep something on the side
{
  id: 'same-total', emoji: '🧮', name: 'Same total, cut between', group: 'Keep something on the side',
  signal: 'Remove stretches that add up to zero', lc: [1171, 'Remove Zero Sum Consecutive Nodes from Linked List', 'remove-zero-sum-consecutive-nodes-from-linked-list', 'Medium'],
  idea: ['Remember prefix sums? If the running total is 5 now and 5 again later, everything **in between adds up to 0**. In an array, you’d count it. In a list, you can remove it with one arrow.',
    'So write down, for every total, the **last** node that has it. Then walk through again. At each node, jump straight to whatever follows the last node with the same total.',
    'One jump can skip several zero stretches at once, even if one is inside the other. The dummy matters here. It has the total 0, so stretches at the very start get removed too.'],
  hold: 'A map from each running total to its last node.', arrows: 'Every node that stays points behind the last node with its total.', why: 'Equal totals mean a sum of zero in between.', cost: 'O(n) time and space.',
  problem: 'Keep removing stretches that add up to 0 until none are left. Here: `5 → 2 → -3 → 1 → 4`.',
  trap: 'You need the **last** node with each total, not the first. So let later nodes overwrite the map, and finish that pass before you start cutting.',
  code: `def removeZeroSumSublists(head):
    dummy = ListNode(0, head)
    last_node, total, node = {}, 0, dummy¤init
    while node:
        total += node.val¤note
        last_node[total] = node¤note
        node = node.next
    total, node = 0, dummy¤again
    while node:
        total += node.val
        node.next = last_node[total].next¤jump
        node = node.next
    return dummy.next¤done`, jump: 'Next node ⏭',
  run(add) {
    const v = ['D', 5, 2, -3, 1, 4], nx = seq(6), T = [0], last = {}, off = new Set(); for (let i = 1; i < 6; i++) T.push(T[i - 1] + v[i]);
    const nm = x => x ? `the ${num(v[x])}` : 'D';
    const view = (n, upto, o = {}) => chain(v, { next: nx, room: 34, names: T.map((t, i) => i <= upto ? `= ${t}` : ''), ptr: { node: n }, cls: i => off.has(i) ? 'off' : i === n ? 'now' : (o.same || []).includes(i) ? 'a' : '', ...o });
    const m = hot => panel('🧮', 'The map: running total → last node with it', chips(Object.entries(last).map(([t, x]) => [t, nm(x), +t === hot ? 'put' : ''])));
    add('init', 'The dummy counts as well. Its running total is **0**.', view(-1, -1), m());
    v.forEach((x, i) => { const was = last[T[i]]; last[T[i]] = i; add('note', was === undefined ? `The running total is **${T[i]}**. Note this node in the map.` : `The total is **${T[i]}** again! So everything between ${nm(was)} and here adds up to 0. This node takes over the entry.`, view(i, i, was === undefined ? {} : { same: [was] }), m(T[i]), { g: 1 }); });
    add('again', 'Second pass, from the dummy. This time we move the arrows.', view(0, 5), m(), { g: 1 });
    for (let n = 0; n !== null;) {
      const l = last[T[n]], to = nx[l], jump = l !== n; if (jump) { range(n + 1, l).forEach(i => off.add(i)); nx[n] = to; }
      add('jump', jump ? `The last node with total ${T[n]} is ${nm(l)}. **Jump behind it.** Three nodes disappear at once.` : `${n ? nm(n)[0].toUpperCase() + nm(n).slice(1) : 'The dummy'} is the last node with total ${T[n]} itself. Nothing to cut.`, view(n, 5, jump ? { hot: [n] } : {}), m(T[n]), { g: 1 }); n = to;
    }
    const out = []; for (let i = nx[0]; i !== null; i = nx[i]) out.push(v[i]);
    add('done', `What’s left is **${out.join(' → ')}**, because 2 − 3 + 1 = 0. 🎉`, chain(out, { room: 34, names: ['', ''], ptr: {}, cls: () => 'hit' }), m(), { win: 1 });
    return out;
  }, expect: [5, 4],
  quiz: [['The list is `1 → -1`. What’s in the map for the total 0?', ['The dummy', 'Both nodes, in a list', 'The −1'], 2, 'It overwrites the dummy. So `dummy.next` becomes what follows the −1, and the list is empty.'],
    ['Why can’t it happen that a jump skips too much?', ['Only a zero stretch lies between equal totals', 'The map keeps the first node for each total', 'The second pass checks every sum again'], 0, 'Whatever you jump over adds up to exactly 0, however long it is.']],
  practice: [[560, 'Subarray Sum Equals K', 'subarray-sum-equals-k', 'Medium'], [525, 'Contiguous Array', 'contiguous-array', 'Medium'], [523, 'Continuous Subarray Sum', 'continuous-subarray-sum', 'Medium']],
},
{
  id: 'count-the-endings', emoji: '🚏', name: 'Count only the endings', group: 'Keep something on the side',
  signal: 'How many connected groups are there?', lc: [817, 'Linked List Components', 'linked-list-components', 'Medium'],
  idea: ['Counting groups sounds like you need to track when one begins, when it goes on, and when it stops. But every group has **exactly one last node**. So count those, and forget the rest.',
    'A node is the end of a group if it’s in the set and the node after it isn’t. That’s a question about two neighbors. You need no flag and no memory of what came before.',
    'It works far beyond lists: words in a text, islands in a row, runs of equal numbers. **Count one special spot per group.**'],
  hold: 'A set of the numbers that count.', arrows: 'None. The list is only read.', why: 'Every group has one end, so endings and groups are equally many.', cost: 'O(n) time, and O(size of `nums`) space.',
  problem: 'Some of the list’s values are in `nums`. Neighbors in the list that are both in `nums` belong together. How many groups are there? Here: `4 → 0 → 2 → 5 → 1 → 3` with `nums = [0, 3, 4, 5]`.',
  trap: 'Turn `nums` into a **set** first. Searching a plain list for every node makes it O(n²).',
  code: `def numComponents(head, nums):
    inside, count = set(nums), 0¤init
    while head:
        if head.val in inside:
            after = head.next¤look
            if not after or after.val not in inside:
                count += 1¤end
        head = head.next¤skip
    return count¤done`, jump: 'Next node ⏭',
  run(add) {
    const v = [4, 0, 2, 5, 1, 3], S = new Set([0, 3, 4, 5]); let c = 0; const ends = new Set();
    const view = h => chain(v, { ptr: { head: h }, names: v.map((_, i) => ends.has(i) ? 'end' : ''), cls: i => ends.has(i) ? 'hit' : i === h ? 'now' : S.has(v[i]) ? 'a' : 'dim' });
    const m = () => panel('🚏', 'Groups counted', chips([['endings', c]]));
    add('init', 'Blue nodes are in `nums`. You can see the groups, but the code only sees one node at a time.', view(-1), m());
    v.forEach((x, i) => {
      if (!S.has(x)) { add('skip', `The ${x} isn’t in the set. Go on.`, view(i), m(), { g: 1 }); return; }
      const n = v[i + 1];
      if (n !== undefined && S.has(n)) { add('look', `The ${x} is in the set, and so is the next one, ${n}. The group goes on, so **don’t count**.`, view(i), m(), { g: 1 }); return; }
      c++; ends.add(i); add('end', n === undefined ? `The ${x} is in the set, and nothing comes after it. An **ending**: +1.` : `The ${x} is in the set, but the ${n} after it isn’t. An **ending**: +1.`, view(i), m(), { g: 1 });
    });
    add('done', `Three endings, so there are **${c}** groups. 🎉`, view(-1) + facts({ Groups: c }), m(), { win: 1 });
    return c;
  }, expect: 3,
  quiz: [['Could you count the **beginnings** instead?', ['No, because a group can have more than one beginning', 'Yes, but then you need to look at the node before', 'Yes, but only if the list is sorted'], 1, 'Same idea. In a list, looking ahead is easier than looking back, so endings need less code.'],
    ['Every node is in `nums`. What’s the answer?', ['1', 'The number of nodes', '0'], 0, 'It’s one long group, and only the last node is an ending.']],
  practice: [[434, 'Number of Segments in a String', 'number-of-segments-in-a-string', 'Easy'], [228, 'Summary Ranges', 'summary-ranges', 'Easy'], [128, 'Longest Consecutive Sequence', 'longest-consecutive-sequence', 'Medium']],
},
{
  id: 'weave-the-copies', emoji: '👯', name: 'Weave in the copies', group: 'Keep something on the side',
  signal: 'Copy a tangled list without a hash map', lc: [138, 'Copy List with Random Pointer', 'copy-list-with-random-pointer', 'Medium'],
  idea: ['You know the solution with a hash map from every node to its copy. It’s good, but it takes O(n) extra space. Can the list itself be the map?',
    'Yes. Put every copy **right behind its original**. Now “the copy of x” is simply `x.next`. If a node’s random arrow goes to x, then its copy’s random arrow goes to `x.next`.',
    'When all random arrows are set, pull the two lists apart. The originals must look exactly as they did before.'],
  hold: 'Nothing but the woven list.', arrows: 'First weave, then set the random ones, then unweave.', why: 'The copy of any node is always one step behind it.', cost: 'O(n) time, and O(1) space besides the copy.',
  problem: 'Each node also has a `random` arrow to any node, or to nothing. Copy the whole thing. Here: `7 → 3 → 9`, and the random arrows go from 7 to 9, from 3 to 7, and from 9 to 3.',
  trap: 'Finish **all** the random arrows before you unweave. A random arrow can point backward, to a pair you’ve already pulled apart.',
  code: `def copyRandomList(head):
    node = head
    while node:
        node.next = Node(node.val, node.next)¤weave
        node = node.next.next¤weave
    node = head
    while node:
        if node.random:
            node.next.random = node.random.next¤random
        node = node.next.next
    copy = head.next if head else None¤split
    while head:
        twin = head.next¤split
        head.next = twin.next¤split
        twin.next = twin.next.next if twin.next else None¤split
        head = head.next¤split
    return copy¤done`, jump: 'Next arrow ⏭',
  run(add) {
    const v = [7, 3, 9], R = [2, 0, 1]; let made = 0, set = 0;
    const slots = () => v.flatMap((x, i) => i < made ? [x, x + '′'] : [x]);
    const pos = i => i + Math.min(i, made);
    const view = (on = -1) => { const w = slots(), copyAt = i => pos(i) + 1; return chain(w.concat(Array(6 - w.length).fill('')), { next: w.map((_, i) => i < w.length - 1 ? i + 1 : null), room: 46, more: [...v.map((_, i) => [pos(i), pos(R[i]), 'soft']), ...range(0, set - 1).map(i => [copyAt(i), copyAt(R[i]), i === on ? 'hot' : 'blue'])], ptr: { node: on < 0 ? -1 : pos(on) }, cls: i => String(w[i]).endsWith('′') ? 'a' : i === pos(on) ? 'now' : '' }); };
    const m = t => panel('👯', 'Where is the copy of a node?', chips([['copy of x', t]]));
    add('weave', 'The arcs on top are the **random** arrows. They’re the hard part, because a copy must point at a copy.', view(), m('?'));
    v.forEach((x, i) => { made++; add('weave', `Make a copy of the ${x} and put it **right behind** the original.`, view(i), m('x.next'), { g: 1 }); });
    v.forEach((x, i) => { set++; add('random', `The ${x} points at the ${v[R[i]]}. So the copy ${x}′ points at the node **behind** the ${v[R[i]]}: its copy, ${v[R[i]]}′.`, view(i), m('x.next'), { g: 1 }); });
    const two = c => chain(v, { label: 'The originals, as before', room: 26, more: v.map((_, i) => [i, R[i], 'soft']) }) + chain(v.map(x => x + '′'), { label: 'The copy', room: 26, more: v.map((_, i) => [i, R[i], 'blue']), cls: () => c });
    add('split', 'Now pull them apart: every node skips one. Each arrow is mended as it was.', two('a'), m('–'), { g: 1 });
    add('done', 'A full **copy**, with its own random arrows, and no hash map. 🎉', two('hit'), m('–'), { win: 1 });
    return R.map((r, i) => [v[i], v[r]]);
  }, expect: [[7, 9], [3, 7], [9, 3]],
  quiz: [['Why does `node.random.next` give the right node?', ['Behind every original stands its copy', 'Random arrows always go to the next node', 'The copy has the same address'], 0, 'That’s the job the hash map did before: from an original to its copy.'],
    ['What’s the drawback compared to the hash map?', ['It takes longer, O(n log n)', 'It only works for short lists', 'It changes the original list for a while'], 2, 'If someone else reads the list at the same time, or it’s read-only, take the map.']],
  practice: [[133, 'Clone Graph', 'clone-graph', 'Medium'], [2807, 'Insert Greatest Common Divisors in Linked List', 'insert-greatest-common-divisors-in-linked-list', 'Medium'], [1485, 'Clone Binary Tree With Random Pointer', 'clone-binary-tree-with-random-pointer', 'Medium', 1], [1490, 'Clone N-ary Tree', 'clone-n-ary-tree', 'Medium', 1]],
},
{
  id: 'pick-one-fairly', emoji: '🎲', name: 'Pick one, fairly', group: 'Keep something on the side',
  signal: 'A random item, but you don’t know how many', lc: [382, 'Linked List Random Node', 'linked-list-random-node', 'Medium'],
  idea: ['To pick a random node, you’d count them first and roll a number. But what if the list is endless, or you may read it only once?',
    'Keep **one candidate**. When node number i arrives, let it take the seat with chance **1 in i**. The first one always sits down. The second takes over half of the time, the third with chance 1/3.',
    'Is that fair to the early ones? Say three nodes each have a chance of 1/3. Node 4 takes the seat with 1/4, so the others keep theirs with 3/4. And 1/3 × 3/4 = **1/4**. Everyone is equal again.'],
  hold: 'One candidate and a counter.', arrows: 'None. The list is only read.', why: 'The chance to survive is always just right to make everyone equal.', cost: 'O(n) time per pick and O(1) space.',
  problem: 'Return the value of a random node. Every node must have the same chance. Here: `10 → 20 → 30 → 40 → 50`, with some dice we rolled for you.',
  trap: 'You can’t stop early. Until the last node has had its roll, the chances aren’t equal.',
  code: `from random import randrange

class Solution:
    def __init__(self, head):
        self.head = head

    def getRandom(self):
        pick, seen, node = None, 0, self.head¤init
        while node:
            seen += 1¤roll
            if randrange(seen) == 0:
                pick = node.val¤take
            node = node.next
        return pick¤done`, jump: 'Next node ⏭',
  run(add) {
    const v = [10, 20, 30, 40, 50], dice = [0, 1, 0, 2, 3]; let p = -1;
    const view = (n, k = n + 1) => chain(v, { names: v.map((_, i) => i < k ? k === 1 ? '1' : `1/${k}` : ''), ptr: { node: n }, cls: i => i === p ? 'hit' : i === n ? 'now' : i < k ? '' : 'dim' });
    const m = (roll = '–', n = 0) => panel('🎲', 'The seat and the dice', chips([['candidate', p < 0 ? 'nobody' : v[p]], [n ? `roll 0 to ${n - 1}` : 'roll', roll]]));
    add('init', 'The seat is empty. Below each node, you’ll see its **chance** to be the pick so far.', view(-1), m());
    v.forEach((x, i) => {
      const old = p, r = dice[i], n = i + 1;
      if (!r) { p = i; add('take', i ? `Roll a number from 0 to ${i}: it’s a **0**. The ${x} takes the seat from the ${v[old]}.` : `The first node always gets the seat.`, view(i), m(r, n), { g: 1 }); }
      else add('roll', `Roll a number from 0 to ${i}: it’s a ${r}, not a 0. The **${v[p]} stays**. Now all ${n} have the same chance.`, view(i), m(r, n), { g: 1 });
    });
    add('done', `This time it’s the **${v[p]}**. Each of the five had a chance of 1/5, and we never counted them first. 🎉`, view(-1, 5), m(), { win: 1 });
    return v[p];
  }, expect: 30,
  quiz: [['There are 10 nodes. What’s the chance for the very **first** one?', ['1/2, because it sat down first', '1/10, like everyone else', 'Less than 1/10, because it was attacked nine times'], 1, 'It must survive nine rolls: 1/2 × 2/3 × … × 9/10. Everything cancels, and 1/10 is left.'],
    ['How do you pick **k** items instead of one?', ['Run the same loop k times and collect the picks', 'Take the first k nodes that roll a 0', 'Keep k seats. Item i gets in with chance k/i'], 2, 'If it gets in, it throws out a random one of the k. Running the loop k times could pick the same node twice.']],
  practice: [[398, 'Random Pick Index', 'random-pick-index', 'Medium'], [384, 'Shuffle an Array', 'shuffle-an-array', 'Medium'], [528, 'Random Pick with Weight', 'random-pick-with-weight', 'Medium']],
},
// ------------------------------------------------------------------ lists inside bigger machines
{
  id: 'unfold-the-branches', emoji: '🪭', name: 'Unfold the branches', group: 'Lists in bigger machines',
  signal: 'Lists hanging from other lists', lc: [430, 'Flatten a Multilevel Doubly Linked List', 'flatten-a-multilevel-doubly-linked-list', 'Medium'],
  idea: ['Some nodes have a **child**, which is the start of another list one floor down. Its nodes can have children too. The result should be one flat list, with each child list right behind its parent.',
    'That smells like recursion. But there’s an easier way: when you meet a child, **splice its whole floor** in between the parent and the next node. Then just walk on.',
    'You’ll walk into the spliced floor next. And if someone there has a child, you do the same again. The list gets longer in front of you while you walk, and in the end it’s flat.'],
  hold: 'The current node, and what came after it.', arrows: 'Four per child: down and back up, out and back in.', why: 'Deeper floors get handled when you reach them, never before.', cost: 'O(n) time and O(1) space. Each floor’s tail is searched only once.',
  problem: 'Flatten all the floors into one doubly linked list. Here: `1 ⇄ 2 ⇄ 3 ⇄ 4`. The 2 has the child list `7 ⇄ 8 ⇄ 9`, and the 8 has the child `11`.',
  trap: 'It’s doubly linked, so repair **both directions**. And set `child` to `None`. The judge checks both.',
  code: `def flatten(head):
    node = head¤init
    while node:
        if node.child:
            after = node.next¤down
            node.next = node.child¤down
            node.child.prev = node¤down
            node.child = None¤down
            tail = node.next¤tail
            while tail.next:
                tail = tail.next¤tail
            tail.next = after¤tie
            if after:¤tie
                after.prev = tail¤tie
        node = node.next¤walk
    return head¤done`, jump: 'Next floor ⏭',
  run(add) {
    let main = [1, 2, 3, 4]; const kids = { 2: [7, 8, 9], 8: [11] }; let n = 0;
    const line = (vals, from, o = {}) => chain(Array(from).fill('').concat(vals, Array(8 - from - vals.length).fill('')), { both: true, low: true, next: [...Array(from), ...vals.map((_, i) => i < vals.length - 1 ? from + i + 1 : null)], names: Array.from({ length: 8 }, (_, i) => kids[vals[i - from]] ? '↓' : ''), ...o });
    const view = (o = {}) => { let h = '', cur = main, from = 0; h += line(main, 0, { cls: i => (o.on || []).includes(main[i]) ? 'hit' : i === n ? 'now' : i < n ? 'dim' : '', hot: o.hot, ptr: { node: n, ...o.ptr } });
      for (;;) { const p = cur.findIndex(x => kids[x]); if (p < 0) break; from += p; cur = kids[cur[p]]; h += line(cur, from, { cls: () => o.kid || 'b' }); } return h; };
    const m = (a = '–') => panel('🪭', 'Put aside for a moment', chips([['after', a]]));
    add('init', 'Three floors. A small ↓ shows who has a child.', view(), m());
    for (; n < main.length; n++) {
      const x = main[n], k = kids[x];
      if (!k) { add('walk', `The ${x} has no child. Walk on.`, view(), m()); continue; }
      const after = main[n + 1];
      add('walk', `The **${x}** has a child list that starts with ${k[0]}.`, view(), m(), { g: 1 });
      add('down', `Remember what comes after: the **${after}**. Then the ${x} points down to the ${k[0]}.`, view({ kid: 'now' }), m(after));
      add('tail', k.length > 1 ? `Walk to the end of the child list: the **${k.at(-1)}**.` : `The child list has just one node, so the ${k[0]} is also its end.`, view({ kid: 'hit' }), m(after));
      delete kids[x]; main.splice(n + 1, 0, ...k); add('tie', `Tie the ${k.at(-1)} to the ${after}. The floor is now part of the list${k.some(y => kids[y]) ? ', and **its own child comes along**' : ''}.`, view({ on: k, hot: [n, n + k.length] }), m());
    }
    n = -1; add('done', `One flat list: **${main.join(', ')}**. 🎉`, view({ on: main }), m(), { win: 1 });
    return main;
  }, expect: [1, 2, 7, 8, 11, 9, 3, 4],
  quiz: [['When is the 11 added to the main list?', ['Together with the 7, 8 and 9', 'When the walk reaches the 8', 'After everything else is flat'], 1, 'Splicing brings one floor at a time. The 8 keeps its child until you get there.'],
    ['You use a stack instead. What do you push when you meet a child?', ['The next node, for later', 'The child, for later', 'Every node of the child list'], 0, 'You go down right away and come back for the rest. The nested levels of the Stack chapter again.']],
  practice: [[114, 'Flatten Binary Tree to Linked List', 'flatten-binary-tree-to-linked-list', 'Medium'], [341, 'Flatten Nested List Iterator', 'flatten-nested-list-iterator', 'Medium'], [897, 'Increasing Order Search Tree', 'increasing-order-search-tree', 'Easy'], [426, 'Convert Binary Search Tree to Sorted Doubly Linked List', 'convert-binary-search-tree-to-sorted-doubly-linked-list', 'Medium', 1]],
},
{
  id: 'list-without-nodes', emoji: '🗃️', name: 'A list without nodes', group: 'Lists in bigger machines',
  signal: 'Neighbors in an array keep merging', lc: [3510, 'Minimum Pair Removal to Sort Array II', 'minimum-pair-removal-to-sort-array-ii', 'Hard'],
  idea: ['Removing from the middle of an array is slow, because everything after it has to move. A linked list does it in O(1). But then you can’t jump to an index anymore. Can you have both?',
    'Yes. Leave the array as it is, and keep two more arrays: `next_of[first]` and `prev_of[first]`, the **indexes of the neighbors** that are still there. That’s a doubly linked list without a single node object.',
    'Here, a heap tells us which pair to merge next. It can’t delete old entries, so when we pop one, we first check if it’s **still true**. If the numbers have changed since, we throw it away.'],
  hold: '`next_of` and `prev_of`, a heap of pairs, and a count of bad neighbors.', arrows: 'Two per merge: around the removed index, in both directions.', why: 'Only the two pairs next to a merge change. All the others stay valid.', cost: 'O(n log n) time and O(n) space.',
  problem: 'In each step, replace the neighbors with the **smallest sum** by their sum (the leftmost pair, if there’s a tie). How many steps until the array never goes down? Here: `[4, 5, 2, 3, 1]`.',
  trap: 'Old heap entries are lies. Compare the stored sum with the **current** one before you believe it.',
  code: `from heapq import heapify, heappush, heappop

def minimumPairRemoval(nums):
    n, steps = len(nums), 0
    next_of = list(range(1, n + 1))¤init
    prev_of = list(range(-1, n - 1))¤init
    def is_drop(a, b):
        return a >= 0 and b < n and nums[a] > nums[b]
    drops = sum(is_drop(i, i + 1) for i in range(n))¤init
    heap = [(nums[i] + nums[i + 1], i) for i in range(n - 1)]¤init
    heapify(heap)¤init
    while drops:
        total, first = heappop(heap)¤stale
        second = next_of[first]¤stale
        if second == n or nums[first] + nums[second] != total:¤stale
            continue  # an old pair¤stale
        left, right = prev_of[first], next_of[second]¤merge
        drops -= is_drop(left, first) + is_drop(first, second)¤merge
        drops -= is_drop(second, right)¤merge
        nums[first] = total¤merge
        next_of[first] = right¤merge
        next_of[second] = n¤merge
        drops += is_drop(left, first) + is_drop(first, right)¤merge
        if right < n:
            prev_of[right] = first¤update
            heappush(heap, (total + nums[right], first))¤update
        if left >= 0:¤update
            heappush(heap, (nums[left] + total, left))¤update
        steps += 1¤update
    return steps¤done`, jump: 'Next pair ⏭',
  run(add) {
    const v = [4, 5, 2, 3, 1], N = 5, nxt = range(1, 5), prv = range(-1, 3), off = new Set(); let steps = 0, heap = range(0, 3).map(i => [v[i] + v[i + 1], i]);
    const less = (a, b) => a[0] - b[0] || a[1] - b[1], alive = () => range(0, 4).filter(i => !off.has(i)), bad = () => alive().filter(i => nxt[i] < N && v[i] > v[nxt[i]]).length;
    const view = (o = {}) => chain(v, { next: nxt.map((j, i) => off.has(i) ? undefined : j < N ? j : null), both: true, room: 30, names: range(0, 4), hot: o.hot, cls: i => off.has(i) ? 'off' : i === o.i ? 'now' : i === o.j ? 'b' : o.win ? 'hit' : '' }) + facts({ Steps: steps, 'Places where it goes down': bad() });
    const m = (top, c) => panel('⛰️', 'The heap: sum of a pair, and its left index', chips([...(top ? [[top[0], 'at ' + top[1], c]] : []), ...heap.slice().sort(less).map(([s, i]) => [s, 'at ' + i])]));
    add('init', 'Every index points at its neighbors. All four pairs go into the heap. It goes down in **two** places.', view(), m());
    while (bad()) {
      heap.sort(less); const e = heap.shift(), [t, i] = e, j = nxt[i];
      if (off.has(i) || j >= N || v[i] + v[j] !== t) { add('stale', off.has(i) || j >= N ? `Pop the pair with sum ${t} at index ${i}. It’s **gone**. Throw it away.` : `Pop: sum ${t} at index ${i}. But now it’s ${v[i]} + ${v[j]} = ${v[i] + v[j]}. An **old entry**. Throw it away.`, view({ i, j }), m(e, 'miss'), { g: 1 }); continue; }
      add('stale', `Pop: sum **${t}** at index ${i}. Check: ${v[i]} + ${v[j]} = ${t}. Still true.`, view({ i, j }), m(e, 'got'), { g: 1 });
      const k = nxt[j], h = prv[i]; v[i] = t; nxt[i] = k; nxt[j] = N; off.add(j); add('merge', `Index ${i} becomes **${t}**, and index ${j} drops out. ${k < N ? `Index ${i} now points at index ${k}.` : `Index ${i} is the new end.`}`, view({ i, hot: [i] }), m());
      if (k < N) { prv[k] = i; heap.push([t + v[k], i]); } if (h >= 0) heap.push([v[h] + t, h]); steps++;
      add('update', `Only the neighbors’ sums have changed. Push the new ${k < N && h >= 0 ? 'pairs' : 'pair'}, and leave the old ones in the heap.`, view({ i }), m());
    }
    add('done', `**${alive().map(i => v[i]).join(', ')}** never goes down. That took **${steps}** steps. 🎉`, view({ win: 1 }), m(), { win: 1 });
    return steps;
  }, expect: 2,
  quiz: [['Why not delete the old pairs from the heap right away?', ['The heap would lose its order for good', 'It would make the answer wrong', 'Finding them there takes O(n)'], 2, 'So we leave them in and check when they come out. This is called lazy deletion.'],
    ['Index 3 has been removed. What must still be correct?', ['`next_of` and `prev_of` of its old neighbors', '`nums[3]`, because the heap still needs it', 'The positions of all later indexes'], 0, 'Nobody points at index 3 anymore, so nobody will ever visit it.']],
  practice: [[3507, 'Minimum Pair Removal to Sort Array I', 'minimum-pair-removal-to-sort-array-i', 'Easy'], [2349, 'Design a Number Container System', 'design-a-number-container-system', 'Medium'], [2289, 'Steps to Make Array Non-decreasing', 'steps-to-make-array-non-decreasing', 'Medium']],
},
{
  id: 'list-for-every-count', emoji: '📇', name: 'A list for every count', group: 'Lists in bigger machines',
  signal: 'Throw out the least used, in O(1)', lc: [460, 'LFU Cache', 'lfu-cache', 'Hard'],
  idea: ['In the LRU Cache, one list is enough: whatever was used moves to the end, and the front gets thrown out. Now the **least often** used item has to go. If there’s a tie, it’s the one that waited longest.',
    'So make one LRU list **for every count**: one for items used once, one for items used twice, and so on. Using an item moves it to the end of the next list.',
    'Which list do you throw out from? Remember the **lowest count**. It’s easy to keep: a new item sets it to 1. And if the lowest list runs empty, its last item has just moved up by one, so the lowest goes up by one too.'],
  hold: 'The count of every key, one list per count, and the lowest count.', arrows: 'An `OrderedDict` moves them. Inside, it’s a hash map plus a doubly linked list.', why: 'Counts only go up in steps of one, so the lowest is never far away.', cost: 'O(1) per operation.',
  problem: 'Build a cache with `get` and `put`. When it’s full, throw out the least used key. In a tie, throw out the one that wasn’t used for the longest time. Here, it has room for 3.',
  trap: '`put` on a key that’s already there **also counts** as a use. And throw something out before you add the new key, not after.',
  code: `from collections import defaultdict, OrderedDict

class LFUCache:
    def __init__(self, capacity):
        self.capacity, self.lowest = capacity, 0¤init
        self.count = {}¤init
        self.lists = defaultdict(OrderedDict)¤init

    def use(self, key):
        times = self.count[key]¤use
        value = self.lists[times].pop(key)¤use
        if times == self.lowest and not self.lists[times]:
            self.lowest += 1¤use
        self.count[key] = times + 1¤use
        self.lists[times + 1][key] = value¤use
        return value

    def get(self, key):
        return self.use(key) if key in self.count else -1¤get

    def put(self, key, value):
        if key in self.count:
            self.use(key)
        else:
            if len(self.count) == self.capacity:
                least_used = self.lists[self.lowest]¤evict
                oldest, _ = least_used.popitem(last=False)¤evict
                del self.count[oldest]¤evict
            self.count[key] = self.lowest = 1¤new
        self.lists[self.count[key]][key] = value¤new`, jump: 'Next call ⏭',
  run(add) {
    const L = { 1: [], 2: [], 3: [] }, cnt = {}; let low = 0; const out = [];
    const view = (op, k, c = 'now') => `<div class="op">${op}</div>` + [1, 2, 3].map(n => chain(L[n].concat(Array(3 - L[n].length).fill('')), { label: `Used ${['', 'once', 'twice', 'three times'][n]}${n === low ? ' (lowest)' : ''}`, next: L[n].map((_, i) => i < L[n].length - 1 ? i + 1 : undefined), both: true, cls: i => L[n][i] === k ? c : n === low ? 'a' : '' })).join('');
    const m = () => panel('🎟️', 'What the calls returned', chips(out.map(([k, r, c]) => [k, r, c])));
    add('init', 'Three lists, all empty. In each one, the item that waited longest stands on the **left**. We leave out the values to keep it readable.', view('LFUCache(3)'), m());
    const get = k => { const op = `get(${k})`; if (!cnt[k]) { out.push([k, '-1', 'miss']); add('get', `**${k}** isn’t in the cache. Return −1.`, view(op), m(), { g: 1 }); return; }
      const c = cnt[k]; L[c].splice(L[c].indexOf(k), 1); let up = false; if (c === low && !L[c].length) { low++; up = true; } cnt[k]++; L[c + 1].push(k); out.push([k, 'found', 'got']);
      add('use', `**${k}** was used ${c === 1 ? 'once' : 'twice'}, and now once more. Move it to the end of the next list.${up ? ` The lowest list is empty, so the lowest count is now **${low}**.` : ''}`, view(op, k, 'hit'), m(), { g: 1 }); };
    const put = k => { const op = `put(${k})`; if (Object.keys(cnt).length === 3) { const o = L[low][0]; add('evict', `The cache is full. Look at the lowest list. **${o}** ${L[low].length > 1 ? 'has waited longest' : 'is the only one there'}, so it goes.`, view(op, o, 'bad'), m(), { g: 1 }); L[low].shift(); delete cnt[o]; cnt[k] = low = 1; L[1].push(k); add('new', `Now there’s room for **${k}**. A new key has a count of 1, so the lowest count is **1**.`, view(op, k), m()); }
      else { cnt[k] = low = 1; L[1].push(k); add('new', `**${k}** is new. It goes to the end of the first list.`, view(op, k), m(), { g: 1 }); } };
    put('A'); put('B'); put('C'); get('A'); get('B'); put('D'); get('C'); get('D'); put('E');
    add('new', 'Every call touched only a few arrows, however full the cache is: **O(1)**. 🎉', view('put(E)', 'E', 'hit'), m(), { win: 1 });
    return out.map(o => o[1]);
  }, expect: ['found', 'found', '-1', 'found'],
  quiz: [['The lowest count is 4, and a new key comes in. What’s the lowest count now?', ['5', '4', '1'], 2, 'The new key has been used once. So you never have to search for the minimum.'],
    ['Why does `lowest += 1` work when the lowest list runs empty?', ['The next list always holds the most items', 'The lists are always filled without gaps', 'The item that left it is now one higher'], 2, 'There may be gaps higher up. But at `lowest + 1`, there’s at least the item that has just moved.']],
  practice: [[146, 'LRU Cache', 'lru-cache', 'Medium'], [432, 'All O`one Data Structure', 'all-oone-data-structure', 'Hard'], [895, 'Maximum Frequency Stack', 'maximum-frequency-stack', 'Hard']],
},
{
  id: 'express-lanes', emoji: '🚄', name: 'Add express lanes', group: 'Lists in bigger machines',
  signal: 'Search a sorted list in O(log n)', lc: [1206, 'Design Skiplist', 'design-skiplist', 'Hard'],
  idea: ['Binary search needs to jump to the middle, and a list can’t. So build **express lanes**: a second list above it that stops only at some nodes, and a third one above that with even fewer stops.',
    'To search, ride the top lane as far as you can without going too far. Then change to the lane below and go on from there. Each lane skips about half of what’s left.',
    'Who gets to be on the upper lanes? **Toss a coin.** Every new node is on the ground lane. With heads, it’s also on the next one up, and so on until tails. No rebalancing, no rotations. Luck keeps it in shape.'],
  hold: 'For each lane, the last node before your number.', arrows: 'One per lane the node is on, both to add and to erase.', why: 'About half the nodes reach each next lane, so there are about log n useful lanes.', cost: 'O(log n) per operation on average, and O(n) space.',
  problem: 'Build a sorted collection with `search`, `add` and `erase`, without a library. Here: search for 14, then add 12.',
  trap: 'Go down when the next node **isn’t smaller** than your number, even if it’s equal. You need the node **before** it, on every lane.',
  code: `from random import random

class Node:
    def __init__(self, val, next):
        self.val, self.next = val, next

class Skiplist:
    def __init__(self):
        self.head = Node(-1, [None] * 16)¤init

    def path(self, num):
        node, path = self.head, []¤start
        for lane in range(15, -1, -1):
            while (node.next[lane]
                   and node.next[lane].val < num):
                node = node.next[lane]¤ride
            path.append(node)¤down
        return path[::-1]

    def search(self, num):
        node = self.path(num)[0].next[0]¤check
        return node is not None and node.val == num¤check

    def add(self, num):
        node = Node(num, [])
        for lane, before in enumerate(self.path(num)):
            node.next.append(before.next[lane])¤link
            before.next[lane] = node¤link
            if random() < 0.5:¤coin
                break¤coin

    def erase(self, num):
        path = self.path(num)
        node = path[0].next[0]
        if not node or node.val != num:
            return False
        for lane, after in enumerate(node.next):
            path[lane].next[lane] = after
        return True`, jump: 'Next step ⏭',
  run(add) {
    const all = ['H', 3, 6, 9, 12, 14, 18], up = [new Set(['H', 3, 6, 9, 14, 18]), new Set(['H', 6, 9, 18]), new Set(['H', 9])];
    const at = [null, null, null]; let lane = -1, node = 'H', goal = 0; const names = ['Ground lane', 'Lane 1', 'Lane 2'], out = [];
    const view = (op, o = {}) => `<div class="op">${op}</div>` + [2, 1, 0].map(l => chain(all.map(x => up[l].has(x) ? x : null), { label: names[l], cls: i => { const x = all[i]; return x === o.new && l <= o.to ? 'hit' : x === o.hit && l === 0 ? 'hit' : l === lane && x === node ? 'now' : at[l] === x ? 'a' : ''; } })).join('');
    const m = () => panel('🚄', 'Where we left each lane', chips([2, 1, 0].filter(l => at[l] !== null).map(l => [names[l].toLowerCase(), at[l]])));
    add('init', 'H is the head. It’s on every lane. Here we need only three.', view('Skiplist'), m());
    const ride = (op, x) => {
      goal = x; at.fill(null); node = 'H'; lane = 2; add('start', `Look for the place of the **${x}**. Start on the top lane.`, view(op), m(), { g: 1 });
      for (; lane >= 0; lane--) {
        const L = all.filter(y => up[lane].has(y));
        for (;;) { const n = L[L.indexOf(node) + 1]; if (n === undefined || n >= x) { at[lane] = node; add('down', `${n === undefined ? 'The lane ends here' : n === x ? `The next stop is the ${n} itself, and that isn’t smaller` : `The next stop is ${n}, too far`}. ${lane ? '**Go down** a lane.' : 'And this is the ground, so **stop**.'}`, view(op), m()); break; } node = n; add('ride', `The next stop is ${n}, still smaller than ${x}. **Ride there.**`, view(op), m()); }
      }
    };
    ride('search(14)', 14); out.push(true); add('check', 'One step further on the ground is the **14**. Found! We touched only two nodes on the way.', view('search(14)', { hit: 14 }), m(), { g: 1 });
    ride('add(12)', 12); up[0].add(12); add('link', 'Behind the 9, on the ground lane: that’s the place for the **12**. Two arrows, as in any list.', view('add(12)', { new: 12, to: 0 }), m(), { g: 1 });
    add('coin', 'Toss a coin: **heads**! 🪙 The 12 may go up a lane.', view('add(12)', { new: 12, to: 0 }), m());
    up[1].add(12); add('link', 'We already know where we left lane 1: at the **9**. So link it there as well.', view('add(12)', { new: 12, to: 1 }), m());
    at.fill(null); add('coin', 'Toss again: **tails**. The 12 stays on two lanes, and we’re done. 🎉', view('add(12)', { new: 12, to: 1 }), m(), { win: 1 });
    return [...out, ...all.filter(x => up[1].has(x)).slice(1)];
  }, expect: [true, 6, 9, 12, 18],
  quiz: [['1,000 nodes, and each coin toss is fair. About how many nodes are on lane 3?', ['125', '333', '500'], 0, 'Half of them reach lane 1, a quarter lane 2, and an eighth lane 3.'],
    ['What’s the worst that can happen?', ['Searches sometimes return a wrong answer', 'It’s a plain list again', 'The nodes on the ground lane get out of order'], 1, 'Then a search takes O(n). But it’s still correct, and with many nodes it practically never happens.']],
  practice: [[707, 'Design Linked List', 'design-linked-list', 'Medium'], [1472, 'Design Browser History', 'design-browser-history', 'Medium'], [729, 'My Calendar I', 'my-calendar-i', 'Medium']],
},
];

// The NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[206, 'Reverse Linked List', 'reverse-linked-list', 'Easy'], 'Save the next node, turn the arrow around, step forward.'],
  [[21, 'Merge Two Sorted Lists', 'merge-two-sorted-lists', 'Easy'], 'Start with a dummy, always take the smaller front, and append the rest.'],
  [[143, 'Reorder List', 'reorder-list', 'Medium'], 'Find the middle, reverse the second half, and merge the two like a zipper.'],
  [[19, 'Remove Nth Node From End of List', 'remove-nth-node-from-end-of-list', 'Medium'], 'Two pointers with a fixed distance, starting from a dummy.'],
  [[138, 'Copy List with Random Pointer', 'copy-list-with-random-pointer', 'Medium'], 'A hash map from each node to its copy, then a second pass for the arrows.'],
  [[2, 'Add Two Numbers', 'add-two-numbers', 'Medium'], 'Add digit by digit, and go on while there’s a digit or a carry.'],
  [[141, 'Linked List Cycle', 'linked-list-cycle', 'Easy'], 'Slow and fast. If they ever meet, there’s a loop.'],
  [[287, 'Find the Duplicate Number', 'find-the-duplicate-number', 'Medium'], 'Read index → value as an arrow. The duplicate is where the loop starts.'],
  [[146, 'LRU Cache', 'lru-cache', 'Medium'], 'A hash map to find a node, and a doubly linked list to move it, both in O(1).'],
  [[23, 'Merge k Sorted Lists', 'merge-k-sorted-lists', 'Hard'], 'Keep the front of each list in a heap. The smallest one is always on top.'],
  [[25, 'Reverse Nodes in k-Group', 'reverse-nodes-in-k-group', 'Hard'], 'Check that k nodes are left, solve the rest first, and then turn your own group around.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
