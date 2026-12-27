// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
57: { under: 'one-list-of-edges', emoji: '📌', test: 'insert([[1, 2], [3, 5], [6, 7], [8, 10], [12, 14]], [4, 8])', cost: 'O(n) time and O(n) memory.',
  ask: 'The intervals are sorted and don’t overlap. Insert a new one, and merge it with everything that it touches.',
  idea: ['Seen from the new interval, there are only three kinds: those that lie completely **before** it, those that lie completely **after** it, and those that **touch** it.', 'Before and after, you just copy. Everything that touches melts into the new one: take the smaller start and the larger end.'],
  code: `def insert(intervals, new):
    before, after = [], []¤init
    new_start, new_end = new¤init
    for start, end in intervals:
        if end < new_start:¤before
            before.append([start, end])¤before
        elif start > new_end:¤after
            after.append([start, end])¤after
        else:  # they touch, so melt them¤melt!
            new_start = min(new_start, start)¤melt
            new_end = max(new_end, end)¤melt
    return before + [[new_start, new_end]] + after¤done`,
  run(s) { const L = [[1, 2], [3, 5], [6, 7], [8, 10], [12, 14]]; let n = [4, 8]; const D = {}; const v = (i, done) => spans([...L.map((x, j) => [x[0], x[1], j === i ? 'now' : D[j] || 'dim', x.join('–')]), [n[0], n[1], 'nb', done ? `${n[0]}–${n[1]}` : `new ${n[0]}–${n[1]}`]], 0, 15); s('init', 'The new interval is **4–8**, in pink.', v(-1)); L.forEach(([a, b], i) => { if (b < n[0]) { s('before', `**${a}–${b}** is over before the new one begins. Copy it.`, v(i)); D[i] = 'a'; } else if (a > n[1]) { s('after', `**${a}–${b}** begins after the new one ends. Copy it.`, v(i)); D[i] = 'a'; } else { n = [Math.min(n[0], a), Math.max(n[1], b)]; s('melt', `**${a}–${b}** touches the new one. Melt them: now it’s **${n[0]}–${n[1]}**.`, v(i)); D[i] = 'dim'; } }); s('done', 'Three of them melted into one. 🎉', v(-1, 1)); return [[1, 2], n, [12, 14]]; } },
56: { under: 'grow-until-it-closes', emoji: '🫠', test: 'merge([[8, 10], [1, 4], [2, 6], [9, 13]])', cost: 'O(n log n), because of the sorting.',
  ask: 'Merge all the intervals that overlap.',
  idea: ['In a mess, everybody could overlap with everybody. So **sort by start**. Then each new interval can only overlap with the last one of the result.', 'Does it begin before the last one ends? Then push the end of the last one back, if necessary. Otherwise, begin a new one.'],
  trap: 'Take the **larger** end. The new interval may lie completely inside the old one.',
  code: `def merge(intervals):
    result = []¤init
    for start, end in sorted(intervals):¤init
        if result and start <= result[-1][1]:¤melt!
            result[-1][1] = max(result[-1][1], end)¤melt
        else:
            result.append([start, end])¤new
    return result¤done`,
  run(s) { const L = [[8, 10], [1, 4], [2, 6], [9, 13]], S = [...L].sort((x, y) => x[0] - y[0]), R = []; const sp = (X, f) => X.map((x, i) => [x[0], x[1], f(i), x.join('–')]); s('init', 'First as they come …', spans(sp(L, () => 'dim'), 0, 14)); s('init', '… and now sorted by start.', spans(sp(S, () => 'a'), 0, 14)); S.forEach(([a, b], i) => { const l = R.at(-1); if (l && a <= l[1]) { const o = l[1]; l[1] = Math.max(o, b); s('melt', `**${a}–${b}** begins before ${o}. So they overlap, and the end moves to **${l[1]}**.`, spans(sp(S, j => j === i ? 'now' : j < i ? 'dim' : 'a'), 0, 14, { label: 'Sorted' }), spans(sp(R, () => 'hit'), 0, 14, { label: 'The result' })); } else { R.push([a, b]); s('new', `**${a}–${b}**: ${l ? `it begins after ${l[1]}, so it’s a new one` : 'the first one'}.`, spans(sp(S, j => j === i ? 'now' : j < i ? 'dim' : 'a'), 0, 14, { label: 'Sorted' }), spans(sp(R, () => 'hit'), 0, 14, { label: 'The result' })); } }); s('done', `**${R.length}** are left. 🎉`, spans(sp(R, () => 'hit'), 0, 14, { label: 'The result' })); return R; } },
435: { under: 'two-nails', emoji: '✂️', test: 'eraseOverlapIntervals([[1, 5], [2, 4], [4, 6], [5, 9], [7, 8]])', cost: 'O(n log n), because of the sorting.',
  ask: 'How many intervals do you have to remove at least, so that none of them overlap? Touching is fine.',
  idea: ['Turn it around: how many can you **keep**? The interval that ends first is always a good choice, because it leaves the most space for the others.', 'So **sort by end**. Keep an interval if it begins after the last kept one ends. All the others must go.'],
  code: `def eraseOverlapIntervals(intervals):
    intervals.sort(key=lambda pair: pair[1])  # by the end¤init!
    removed, last_end = 0, -inf¤init
    for start, end in intervals:
        if start >= last_end:¤keep
            last_end = end¤keep
        else:
            removed += 1¤out
    return removed¤done`,
  run(s) { const S = [[2, 4], [1, 5], [4, 6], [7, 8], [5, 9]], D = {}; let e = -Infinity, n = 0; const v = i => [spans(S.map((x, j) => [x[0], x[1], j === i ? 'now' : D[j] || 'a', x.join('–')]), 0, 10), facts({ Removed: n })]; s('init', 'Sorted by **end**: whoever ends first is at the top.', ...v(-1)); S.forEach(([a, b], i) => { if (a >= e) { s('keep', `**${a}–${b}**${e === -Infinity ? ' ends first. Keep it.' : ` begins at ${a}, and the last one is over at ${e}. Keep it.`}`, ...v(i)); e = b; D[i] = 'hit'; } else { n++; D[i] = 'bad'; s('out', `**${a}–${b}** begins before ${e}. It has to go.`, ...v(-1)); } }); s('done', `We remove **${n}**, and keep ${5 - n}. 🎉`, ...v(-1)); return n; } },
252: { under: 'the-furthest-end', emoji: '📅', test: 'canAttendMeetings([[13, 15], [8, 10], [9, 12], [16, 18]])', cost: 'O(n log n), because of the sorting.',
  ask: 'Can one person go to all the meetings? That means: no two of them overlap.',
  idea: ['Comparing each meeting with each other one takes n² steps. But if you **sort by start**, you only have to compare neighbors.', 'If even the next one begins after the end of this one, then all the later ones do, too.'],
  code: `def canAttendMeetings(intervals):
    intervals.sort()¤init
    for i in range(1, len(intervals)):
        if intervals[i][0] < intervals[i - 1][1]:¤go!
            return False¤go
    return True`,
  run(s) { const L = [[13, 15], [8, 10], [9, 12], [16, 18]], S = [...L].sort((x, y) => x[0] - y[0]), sp = (X, f) => spans(X.map((x, i) => [x[0], x[1], f(i), x.join('–')]), 8, 18); s('init', 'Four meetings, in a mess.', sp(L, () => 'dim')); s('init', 'Sorted by start. Now we only compare neighbors.', sp(S, () => 'a')); s('go', 'The first one is from **8 to 10**. When does the next one begin?', sp(S, i => i ? 'dim' : 'now')); s('go', 'At **9**, and that’s before 10. They overlap, so it’s **impossible**. 🎉', sp(S, i => i < 2 ? 'bad' : 'dim')); return false; } },
253: { under: 'plus-one-minus-one', emoji: '🚪', test: 'minMeetingRooms([[0, 6], [1, 3], [2, 5], [5, 8], [7, 9]])', cost: 'O(n log n), because of the sorting.',
  ask: 'How many rooms do you need, so that all the meetings can take place?',
  idea: ['It doesn’t matter who’s in which room. Only one thing matters: how many meetings are running **at the same time** at most?', 'So look at the moments when something changes. At each start, **plus one**. At each end, **minus one**. Sort these moments, and count along.'],
  trap: 'If one meeting ends exactly when another begins, the room is free. So the −1 must come first. Sorting (time, −1) and (time, 1) does that by itself.',
  code: `def minMeetingRooms(intervals):
    moments = []¤init
    for start, end in intervals:¤init
        moments += [(start, 1), (end, -1)]¤init!
    rooms = running = 0¤init
    for _, change in sorted(moments):¤go
        running += change¤go
        rooms = max(rooms, running)¤go
    return rooms¤done`,
  run(s) { const L = [[0, 6], [1, 3], [2, 5], [5, 8], [7, 9]], M = L.flatMap(([a, b]) => [[a, 1], [b, -1]]).sort((x, y) => x[0] - y[0] || x[1] - y[1]); let r = 0, b = 0; const v = t => [spans(L.map(x => [x[0], x[1], x[0] <= t && t < x[1] ? 'now' : x[1] <= t ? 'dim' : 'a', x.join('–')]), 0, 9), facts({ Running: r, 'Most so far': b })]; s('init', 'Five meetings.', ...v(-1)); for (const t of [...new Set(M.map(m => m[0]))]) { const X = M.filter(m => m[0] === t); X.forEach(m => { r += m[1]; b = Math.max(b, r); }); s('go', `Time **${t}**: ${X.map(m => m[1] > 0 ? 'one begins' : 'one ends').join(', and ')}. Now ${r} ${r === 1 ? 'is' : 'are'} running.`, ...v(t)); } s('done', `We need **${b}** rooms. 🎉`, ...v(99)); return b; } },
1851: { under: 'begun-minus-ended', emoji: '🎣', test: 'minInterval([[1, 4], [2, 4], [3, 6], [4, 4]], [5, 2, 4])', cost: 'O((n + q) log (n + q)) time.',
  ask: 'For each question q: how long is the **shortest** interval that contains q? If there’s none, the answer is −1. The length is right − left + 1.',
  idea: ['Nobody forces you to answer the questions in their order. **Sort them**, and the intervals too, by start. Then you only move from left to right.', 'At each question, push all the intervals that have already begun into a heap, the shortest on top. If the top one is **already over**, throw it away for good: the next questions are even further to the right.'],
  code: `def minInterval(intervals, queries):
    intervals.sort()¤init
    heap, answer, opened = [], {}, 0¤init
    for query in sorted(queries):¤init!
        while (opened < len(intervals)¤push
               and intervals[opened][0] <= query):¤push
            start, end = intervals[opened]¤push
            heappush(heap, (end - start + 1, end))¤push
            opened += 1¤push
        while heap and heap[0][1] < query:¤pop
            heappop(heap)  # it's over¤pop
        answer[query] = heap[0][0] if heap else -1¤take
    return [answer[query] for query in queries]¤done`,
  run(s) { const L = [[1, 4], [2, 4], [3, 6], [4, 4]], Q = [5, 2, 4], H = [], W = {}; let i = 0, q; const v = () => [spans([...L.map((x, j) => [x[0], x[1], H.some(h => h[2] === j) ? 'a' : 'dim', x.join('–')]), ...(q ? [[q, q, 'now', '' + q]] : [])], 0, 7), chips('Heap: length → end', H.map(h => [h[0], h[1]]), { is: { hit: W[q] ? 0 : -1 }, none: 'Empty' }), chips('Answers: question → length', Object.entries(W), { none: 'None yet' })]; s('init', 'We answer the questions in this order: **2, 4, 5**.', ...v()); for (q of [2, 4, 5]) { const n = []; while (i < 4 && L[i][0] <= q) { n.push(L[i].join('–')); H.push([L[i][1] - L[i][0] + 1, L[i][1], i++]); } H.sort((a, b) => a[0] - b[0]); s('push', n.length ? `Question **${q}**: ${list(n)} ${n.length > 1 ? 'have' : 'has'} begun, so into the heap.` : `Question **${q}**: no new ones have begun.`, ...v()); const o = []; while (H.length && H[0][1] < q) o.push(L[H.shift()[2]].join('–')); if (o.length) s('pop', `${list(o)} ${o.length > 1 ? 'are' : 'is'} already over. Throw ${o.length > 1 ? 'them' : 'it'} away.`, ...v()); W[q] = H[0][0]; s('take', `On top is the shortest one, with the length **${W[q]}**.`, ...v()); } q = 0; s('done', 'At the end, return the answers in the old order. 🎉', ...v()); return Q.map(x => W[x]); } },
}))(KIT);
