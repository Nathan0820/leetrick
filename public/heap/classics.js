// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
703: { under: 'worst-on-top', emoji: '🥇', test: 'run(3, [4, 5, 8, 2], "add 3", "add 5", "add 10")', cost: 'O(log k) for each new number.',
  ask: 'Numbers keep arriving. After each one, tell what the k-th largest number is right now.',
  idea: ['You don’t need all the numbers, only the **k best ones**. All the others can never be the k-th largest again.', 'Keep these k numbers in a heap with the **smallest one on top**. That top is exactly the k-th largest. When a new number comes, push it in, and throw out the smallest one.'],
  code: `class KthLargest:
    def __init__(self, k, nums):
        self.k, self.best = k, []¤init
        for val in nums:¤init
            self.add(val)¤init
    def add(self, val):
        heappush(self.best, val)¤add
        if len(self.best) > self.k:¤add!
            heappop(self.best)¤add
        return self.best[0]¤add`,
  run(s) { const H = [], O = [], up = x => { H.push(x); H.sort((a, b) => a - b); return H.length > 3 ? H.shift() : null; }; const v = is => [chips('The best 3, the smallest on top (left)', H, { is }), chips('Answers', O, { none: 'None yet' })]; [4, 5, 8].forEach(up); s('init', 'k = 3. The first three numbers simply go in.', ...v()); up(2); s('init', 'Then the **2**: that makes four, so the smallest one goes. That’s the 2 itself.', ...v()); for (const x of [3, 5, 10]) { const o = up(x); O.push(H[0]); s('add', `**add ${x}**: push it in, and throw out the smallest one, the ${o}. The 3rd largest is **${H[0]}**.`, ...v({ hit: 0 })); } s('add', 'The top always knows the answer. 🎉', ...v({ hit: 0 })); return O; } },
1046: { under: 'glue-the-smallest', emoji: '🪨', test: 'lastStoneWeight([2, 7, 4, 1, 8, 1])', cost: 'O(n log n).',
  ask: 'Take the two heaviest stones, and smash them together. If they weigh the same, both are gone. Otherwise, the difference remains. How heavy is the last stone?',
  idea: ['You always need the two **heaviest** ones, and new stones keep coming in. Sorting again each time would be too slow. That’s what a heap is for.', 'Python’s heap only gives you the smallest value. So store the weights **with a minus**: then the heaviest one is the smallest number.'],
  code: `def lastStoneWeight(stones):
    heap = [-stone for stone in stones]¤init
    heapify(heap)¤init
    while len(heap) > 1:
        heavy, light = -heappop(heap), -heappop(heap)¤go!
        if heavy > light:¤push
            heappush(heap, light - heavy)¤push
    return -heap[0] if heap else 0¤done`,
  run(s) { const H = [8, 7, 4, 2, 1, 1]; const v = is => chips('The stones, the heaviest on top (left)', H, { is }); s('init', 'The heaviest stone is on top. For that, the code stores the weights with a minus, because Python’s heap always has the smallest on top.', v()); while (H.length > 1) { s('go', `Take the two heaviest: **${H[0]}** and **${H[1]}**.`, v({ now: [0, 1] })); const d = H.shift() - H.shift(); if (d) { H.push(d); H.sort((a, b) => b - a); } s('push', d ? `A stone with **${d}** is left over. Push it back.` : 'They weigh the same, so both are gone.', v({ hit: d ? H.indexOf(d) : -1 })); } s('done', `The last stone weighs **${H[0]}**. 🎉`, v({ hit: 0 })); return H[0]; } },
973: { under: 'worst-on-top', emoji: '📍', test: 'kClosest([[3, 3], [5, -1], [-2, 4], [1, 1]], 2)', cost: 'O(n log k) time and O(k) memory.',
  ask: 'Which k points are closest to the point (0, 0)? Any order is fine.',
  idea: ['Keep only the **k best points** so far. When a new one comes, you ask: is it better than the **worst** of them? So the farthest one must be on top of the heap.', 'For comparing, you don’t need a square root. If x² + y² is smaller, the distance is smaller, too. And for a max heap in Python, store it **with a minus**.'],
  code: `def kClosest(points, k):
    heap = []  # the farthest one is on top¤init
    for x, y in points:
        distance = x * x + y * y¤go
        heappush(heap, (-distance, x, y))¤go!
        if len(heap) > k:¤go
            heappop(heap)  # throw out the farthest¤go
    return [[x, y] for _, x, y in heap]¤done`,
  run(s) { const P = [[3, 3], [5, -1], [-2, 4], [1, 1]], H = [], nm = p => `(${num(p[0])}, ${num(p[1])})`; const v = (i, is) => [row(P.map(nm), { max: 76, is: { now: i, dim: j => j < i } }), chips('The best 2, the farthest on top (left): point → distance²', H.map(h => [nm(h.p), h.d]), { is })]; s('init', 'We want the 2 closest points. The heap gets the distances with a minus, so the **farthest** one is on top, ready to go.', ...v(-1)); P.forEach((p, i) => { const d = p[0] ** 2 + p[1] ** 2; H.push({ p, d }); H.sort((a, b) => b.d - a.d); if (H.length > 2) { s('go', `**${nm(p)}** has ${d}. Now there are three, and **${nm(H[0].p)}** is the farthest. It goes.`, ...v(i, { bad: 0 })); H.shift(); } else s('go', `**${nm(p)}**: ${Math.abs(p[0])}² + ${Math.abs(p[1])}² = **${d}**. There’s still room.`, ...v(i, { now: H.findIndex(h => h.p === p) })); }); s('done', 'These two are the closest ones. 🎉', ...v(9, { hit: [0, 1] })); return H.map(h => h.p); } },
215: { under: 'worst-on-top', emoji: '✂️', test: 'findKthLargest([3, 2, 8, 5, 6, 4], 4)', cost: 'O(n) on average, with quickselect.',
  ask: 'What’s the k-th largest number in the list?',
  idea: ['A heap with k numbers does it in n log k. But there’s an even faster way: **quickselect**. Take any number as the pivot, and split the others into larger ones, equal ones and smaller ones.', 'Now just **count**. If there are at least k larger ones, the answer is among them. If not, skip them, and search in the smaller ones. You only go on with **one side**, so it’s n + n/2 + n/4 + …, and that’s 2n.'],
  code: `def findKthLargest(nums, k):
    while True:
        pivot = random.choice(nums)¤pick
        larger = [num for num in nums if num > pivot]¤split
        equal = nums.count(pivot)¤split
        if k <= len(larger):¤go!
            nums = larger¤go
        elif k <= len(larger) + equal:¤hit
            return pivot¤hit
        else:
            k -= len(larger) + equal¤skip
            nums = [num for num in nums if num < pivot]¤skip`,
  run(s) { let A = [3, 2, 8, 5, 6, 4], k = 4; for (const p of [2, 5, 4]) { const L = A.filter(x => x > p), S = A.filter(x => x < p); s('pick', `We’re looking for number **${k}** from the top. By chance, the pivot is the **${p}**.`, row(A, { is: { now: A.indexOf(p) } }), facts({ k })); const v = is => [chips('Larger', L, { is: { [is === 'L' ? 'hit' : 'a']: () => 1 }, none: 'Nobody' }), chips('Equal', [p], { is: { [is === 'E' ? 'hit' : 'now']: 0 } }), chips('Smaller', S, { is: { [is === 'S' ? 'hit' : is ? 'dim' : 'nb']: () => 1 }, none: 'Nobody' }), facts({ k })]; s('split', `Split: ${L.length || 'none'} larger, one equal, and ${S.length || 'none'} smaller.`, ...v()); if (k <= L.length) { s('go', `There are ${L.length} larger ones, and k is ${k}. So the answer is **among them**. The rest is gone.`, ...v('L')); A = L; } else if (k > L.length + 1) { const o = k; k -= L.length + 1; s('skip', `The ${L.length} larger ones and the pivot aren’t enough for k = ${o}. Skip these ${L.length + 1} numbers. Now we need number **${k}** of the smaller ones.`, ...v('S')); A = S; } else { s('hit', `Nobody is larger, so the pivot itself is number ${k}: **${p}**. 🎉`, ...v('E')); return p; } } } },
621: { under: 'locked-and-ready', emoji: '⏳', test: 'leastInterval(["A", "A", "A", "B", "B", "C"], 2)', cost: 'O(time), with at most 26 letters in the heap.',
  ask: 'Each letter is a task that takes one unit of time. Between two equal tasks, there must be at least n other units. How long does it take to finish everything?',
  idea: ['The task that’s left **most often** is the most dangerous one, because it needs the most breaks. So always do that one first. A heap by count finds it.', 'After it’s done, the task has to rest. Put it in a **queue** together with the time when it’s allowed to come back. If nobody is ready, you have to wait.'],
  code: `def leastInterval(tasks, n):
    counts = Counter(tasks).items()¤init
    ready = [(-count, task) for task, count in counts]¤init
    heapify(ready)¤init
    resting, time = deque(), 0¤init
    while ready or resting:
        if resting and resting[0][0] <= time:¤back
            _, left, task = resting.popleft()¤back
            heappush(ready, (left, task))¤back
        if ready:¤go
            left, task = heappop(ready)¤go
            if left + 1:  # do it, and let it rest¤go
                resting.append((time + n + 1, left + 1, task))¤go!
        time += 1
    return time¤done`,
  run(s) {
    let H = [['A', 3], ['B', 2], ['C', 1]], Q = [], t = 0; const T = []; const v = () => [row([...T, ...Array(7 - T.length).fill('')], { label: 'What happens when', names: true, is: { now: T.length - 1, ghost: i => i >= T.length } }), chips('Ready: task → how often', H, { none: 'Nobody' }), chips('Resting: task → back at', Q.map(q => [q[0], q[2]]), { none: 'Nobody' })];
    s('init', 'A has to be done three times, so it’s the most dangerous one. After a task, it rests for 2 units. The code writes the counts with a minus, because Python’s heap always has the smallest on top. So −3 means “3 left”.', ...v());
    while (H.length || Q.length) { if (Q.length && Q[0][2] <= t) { const q = Q.shift(); H.push([q[0], q[1]]); H.sort((a, b) => b[1] - a[1]); s('back', `Time ${t}: **${q[0]}** has rested long enough. It goes back into the heap.`, ...v()); }
      if (H.length) { const [c, k] = H.shift(); T.push(c); if (k > 1) Q.push([c, k - 1, t + 3]); s('go', `Time ${t}: do **${c}**.${k > 1 ? ` It has to be done ${k > 2 ? 'twice' : 'once'} more, and may come back at ${t + 3}.` : ' That one is finished.'}`, ...v()); } else { T.push('–'); s('go', `Time ${t}: nobody is ready. **Wait.**`, ...v()); } t++; }
    s('done', `Together, that’s **${t}** units of time. 🎉`, ...v()); return t; } },
355: { under: 'one-from-each', emoji: '🐦', test: 'run("post 1 a", "post 2 b", "post 2 c", "follow 1 2", "post 1 d", "feed 1", "unfollow 1 2", "feed 1")', cost: 'The feed takes O(f + 10 log f) for f people.',
  ask: 'Build a tiny Twitter: post, follow, unfollow, and show the **10 newest** tweets from yourself and everyone that you follow.',
  idea: ['Give each tweet a **time**, and store a list for each person. Each of these lists is already sorted by itself, with the newest one at the end.', 'So the feed is: merge several sorted lists, but only the first 10. Put the **newest tweet of each person** into a heap. Take the newest of all, and push in the next one **from the same person**.'],
  code: `class Twitter:
    def __init__(self):
        self.time = 0¤init
        self.tweets = defaultdict(list)¤init
        self.follows = defaultdict(set)¤init
    def postTweet(self, user, tweet):
        self.time -= 1  # newer is smaller¤post
        self.tweets[user].append((self.time, tweet))¤post
    def getNewsFeed(self, user):
        heap, feed = [], []
        for person in self.follows[user] | {user}:¤heap
            if self.tweets[person]:¤heap
                index = len(self.tweets[person]) - 1¤heap
                time, tweet = self.tweets[person][index]¤heap
                heap.append((time, tweet, person, index))¤heap
        heapify(heap)¤heap
        while heap and len(feed) < 10:
            _, tweet, person, index = heappop(heap)¤take
            feed.append(tweet)¤take
            if index:  # the next one of this person¤take!
                time, tweet = self.tweets[person][index - 1]¤take
                entry = (time, tweet, person, index - 1)¤take
                heappush(heap, entry)¤take
        return feed
    def follow(self, follower, followee):
        self.follows[follower].add(followee)¤follow
    def unfollow(self, follower, followee):
        self.follows[follower].discard(followee)¤follow`,
  run(s) { const W = { 1: [], 2: [] }, O = []; let t = 0, H = [], F = null, on = 0; const v = is => [chips('Tweets of 1: tweet → time', W[1], { is: { hit: i => F && F.includes(W[1][i][0]) }, none: 'None' }), chips('Tweets of 2', W[2], { is: { hit: i => F && F.includes(W[2][i][0]) }, none: 'None' }), chips('Heap: the newest of each person', H.map(h => [h[1], h[0]]), { is, none: '–' }), chips('Feed', F || [], { none: '–' })]; const post = (u, x) => W[u].push([x, ++t]); s('init', 'Two people, and nobody has written anything yet.', ...v()); post(1, 'a'); post(2, 'b'); post(2, 'c'); s('post', 'Person 1 posts a, and person 2 posts b and c. Each tweet gets a time.', ...v()); on = 1; s('follow', 'Person 1 follows person 2.', ...v()); post(1, 'd'); s('post', 'Person 1 posts d, at time 4.', ...v()); F = []; H = [[4, 'd', 1, 1], [3, 'c', 2, 1]]; s('heap', 'Now the feed of person 1. The **newest one of each** goes into the heap: d and c.', ...v()); while (H.length) { const [, x, u, i] = H.shift(); F.push(x); if (i) H.push([W[u][i - 1][1], W[u][i - 1][0], u, i - 1]); H.sort((a, b) => b[0] - a[0]); s('take', `The newest one is **${x}**.${i ? ` Behind it comes ${W[u][i - 1][0]}, from the same person.` : ' That was the last one of this person.'}`, ...v()); } O.push(F); F = null; s('follow', 'Person 1 doesn’t follow person 2 anymore.', ...v()); F = ['d', 'a']; O.push(F); s('take', 'The feed now has only their own tweets: d and a. 🎉', ...v()); return O; } },
295: { under: 'move-the-border', emoji: '⚖️', test: 'run("add 5", "add 2", "add 8", "median", "add 9", "median")', cost: 'O(log n) for adding, and O(1) for the median.',
  ask: 'Numbers keep arriving. Tell the median at any time: the one in the middle, or the average of the two in the middle.',
  idea: ['You don’t need the whole order, only **the middle**. So split the numbers into a small half and a large half. You need the largest one of the small half, and the smallest one of the large half.', 'That’s two heaps that face each other. Push each new number **through both**: first into the small half, then its largest one moves over. If the large half gets too big, one comes back.'],
  code: `class MedianFinder:
    def __init__(self):
        self.small, self.large = [], []¤init
    def addNum(self, num):
        # through the small half into the large one
        heappush(self.small, -num)¤add
        heappush(self.large, -heappop(self.small))¤move!
        if len(self.large) > len(self.small):¤bal
            heappush(self.small, -heappop(self.large))¤bal
    def findMedian(self):
        if len(self.small) > len(self.large):¤med
            return float(-self.small[0])¤med
        return (self.large[0] - self.small[0]) / 2¤med`,
  run(s) {
    const A = [], B = [], O = []; const v = (a, b) => [chips('Small half, the largest on the right', A, { is: a }), chips('Large half, the smallest on the left', B, { is: b }), chips('Medians', O, { none: 'None yet' })]; const srt = H => H.sort((x, y) => x - y);
    s('init', 'Two empty heaps that face each other. The small half gets its numbers with a minus, so its **largest** number is on top.', ...v());
    for (const c of [5, 2, 8, 'm', 9, 'm']) { if (c === 'm') { const o = A.length > B.length; O.push(o ? A.at(-1) : (A.at(-1) + B[0]) / 2); s('med', o ? `The small half has one more. So the median is its largest number: **${O.at(-1)}**.` : `Both halves are equally large. So it’s the average of ${A.at(-1)} and ${B[0]}: **${O.at(-1)}**. 🎉`, ...v({ hit: A.length - 1 }, o ? {} : { hit: 0 })); continue; }
      A.push(c); srt(A); s('add', `**${c}** comes. We don’t know yet where it belongs, so it goes into the small half first.`, ...v({ now: A.indexOf(c) }, {}));
      const x = A.pop(); B.push(x); srt(B); s('move', `The largest number of the small half, the **${x}**, moves over into the large half. Now every number is on its right side.`, ...v({}, { now: B.indexOf(x) }));
      if (B.length > A.length) { const y = B.shift(); A.push(y); s('bal', `Now the large half is too big. Its smallest number, the **${y}**, comes back.`, ...v({ now: A.length - 1 })); } }
    return O; } },
}))(KIT);
