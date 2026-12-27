// Every lesson: the trick, a LeetCode problem, Python code, a step generator, a quiz and practice links.
// In `code`, text after ¤ is a tag; a step names a tag to say which lines are running (one tag can mark several lines).
// Each step is add(tag, note, stage, memory, options). Text fields use `code` and **bold**.

const md = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/`([^`]+)`/g, (_, c) => `<code${c.length < 19 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*([^*]+)\*\*/g, (_, b) => `<b${/^\S+ .{1,9}$/.test(b) ? ' class="nb"' : ''}>${b}</b>`);
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const num = x => String(x).replace('-', '−');
const list = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0];
const s1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ---------- small parts ----------
const panel = (icon, title, html) => `<p>${icon} ${title}</p>${html}`;
const chips = (list, none = 'Nothing yet') => `<div class="chips">${list.map(([k, v, c = '']) => `<span class="chip ${c}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>`).join('')}${list.length ? '' : `<em>${none}</em>`}</div>`;
const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>`;

// ---------- drawings ----------
// bars: [from, to, class, text] line up under the cells; room reserves space for them.
function row(arr, { label = '', cls = () => '', names, bars, room = 0, max = 60 } = {}) {
  const cols = `style="grid-template-columns:repeat(${arr.length},minmax(0,${max}px))`;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="row" ${cols}">${arr.map((v, i) => `<div class="cell ${cls(i)}">${v}</div>`).join('')}${names ? names.map(x => `<small>${x}</small>`).join('') : ''}</div>${room
    ? `<div class="row bars" ${cols};min-height:${room * 27}px">${(bars || []).map(([a, b, c, t]) => `<i class="${c}" style="grid-column:${a + 1}/${b + 2}">${t}</i>`).join('')}</div>` : ''}</div>`;
}
const grid = (m, cls, max = 60) => `<div class="grid" style="grid-template-columns:repeat(${m[0].length},minmax(0,${max}px))">${m.map((r, i) => r.map((v, j) => `<div class="cell ${cls(i, j)}">${v}</div>`).join('')).join('')}</div>`;
const lab = s => `<p class="lab">${s}</p>`;
// A drawing on squared paper from [x0, y0] to [x1, y1], y goes up. Items: { seg: [x, y, u, v] }, { dot: [x, y], t: text }, { circ: [x, y, r] }, { poly: [[x, y], …] }, each with a class c.
function plot([x0, y0, x1, y1], items, { h = 180, every = 1 } = {}) {
  const k = Math.min(228 / (x1 - x0), h / (y1 - y0)), W = 36 + (x1 - x0) * k, H = 36 + (y1 - y0) * k, X = x => +(18 + (x - x0) * k).toFixed(1), Y = y => +(H - 18 - (y - y0) * k).toFixed(1), at = p => `${X(p[0])} ${Y(p[1])}`;
  let g = ''; for (let x = x0; x <= x1; x += every) g += `M${X(x)} ${Y(y0)}V${Y(y1)}`; for (let y = y0; y <= y1; y += every) g += `M${X(x0)} ${Y(y)}H${X(x1)}`;
  return `<svg class="plot" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" style="width:${W.toFixed(1)}px" aria-hidden="true"><path class="g" d="${g}"/>${items.map(({ seg, dot, circ, poly, c = '', t, dx = 10, dy = -4 }) => seg ? `<path class="l ${c}" d="M${at(seg)}L${at(seg.slice(2))}"/>` : poly ? `<path class="f ${c}" d="M${poly.map(at).join('L')}Z"/>` : circ ? `<circle class="f ${c}" cx="${X(circ[0])}" cy="${Y(circ[1])}" r="${(circ[2] * k).toFixed(1)}"/>`
    : `<circle class="d ${c}" cx="${X(dot[0])}" cy="${Y(dot[1])}" r="6.5"/>${t === undefined ? '' : `<text x="${X(dot[0]) + dx}" y="${Y(dot[1]) + dy}">${t}</text>`}`).join('')}</svg>`;
}
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);

const LESSONS = [
// ------------------------------------------------------------------ points and shapes
{
  id: 'a-direction-without-fractions', emoji: '📐', name: 'A direction without fractions', group: 'Points and shapes',
  signal: 'Which points are on the same line?', lc: [149, 'Max Points on a Line', 'max-points-on-a-line', 'Hard'],
  idea: ['Three points are on one line if you go from the first to the second in the **same direction** as from the first to the third. The slope, height divided by width, sounds perfect for that. But 1/3 isn’t exact on a computer, and a vertical line even divides by 0.',
    'So don’t divide at all! Keep the direction as **two whole numbers** (dx, dy), and make them as small as possible with the gcd: (4, 2) and (6, 3) both become (2, 1). Then equal directions are really equal, and you can use them as a key.',
    'One more thing: (−2, −1) is the same line as (2, 1), only backward. So turn the signs around if dx is negative. Now stand on each point, count the directions to the others, and the most common one wins. In geometry: stay with **whole numbers** as long as you can.'],
  track: 'From each point: how often each direction occurs.', step: 'Direction = (dx / g, dy / g), with g = gcd(dx, dy).', why: 'Same starting point and same direction means same line.', cost: 'O(n² · log) for n points.',
  problem: 'How many points at most are on one straight line? The points are in the picture.',
  trap: 'If dx is 0, the sign of **dy** decides. Otherwise, up and down would be two different directions.',
  code: `def maxPoints(points):
    best = 1
    for i, (x1, y1) in enumerate(points):
        directions = Counter()¤start
        for x2, y2 in points[i + 1:]:
            dx, dy = x2 - x1, y2 - y1¤dir
            divisor = gcd(dx, dy)¤dir
            if dx < 0 or dx == 0 and dy < 0:¤dir
                divisor = -divisor¤dir
            directions[dx // divisor, dy // divisor] += 1¤dir
        most = max(directions.values(), default=0)¤best
        best = max(best, 1 + most)¤best
    return best¤done`, jump: 'Next point ⏭',
  run(add) {
    const A = [[3, 2], [1, 1], [5, 3], [4, 1], [2, 3], [1, 4]], S = {}, [x, y] = A[0]; let best = 1;
    const view = (i, hit = []) => plot([0, 0, 6, 5], [...A.slice(1, i + 1).map((p, k) => ({ seg: [x, y, ...p], c: k + 1 === i ? 'hot' : hit.includes(k + 1) ? 'good' : 'soft' })), ...(hit.length ? [{ seg: [1, 4, 4, 1], c: 'good' }] : []), ...A.map((p, k) => ({ dot: p, c: k === 0 ? 'now' : k === i ? 'a' : hit.includes(k) ? 'hit' : '' }))]) + facts({ Best: best });
    const mem = () => panel('🧭', 'Directions from the yellow point', chips(Object.entries(S).map(([k, n]) => [`(${k})`, `${n}×`])));
    add('start', 'We stand on the point **(3, 2)**, and look at all the others from there.', view(0), mem());
    A.slice(1).forEach(([u, v], j) => { const dx = u - x, dy = v - y; let g = gcd(dx, dy); if (dx < 0) g = -g; const k = `${dx / g}, ${dy / g}`; S[k] = (S[k] || 0) + 1; add('dir', `To (${u}, ${v}): the step is (${num(dx)}, ${num(dy)})${g === 1 ? '' : g === -1 ? ', and dx is negative, so turn the signs around' : `. Divide by ${-g}, and turn the signs around`}. The direction is **(${num(k)})**${S[k] > 1 ? `, for the ${['', '', 'second', 'third'][S[k]]} time` : ''}.`, view(j + 1), mem(), { g: 1 }); });
    best = 4; const hit = [3, 4, 5]; add('best', 'The direction (1, −1) occurs **three** times. With the yellow point itself, that’s 4 points on one line.', view(0, hit), mem(), { g: 1 });
    add('done', `From the other points, it doesn’t get better. So the answer is **${best}**. 🎉`, view(0, hit), mem(), { win: 1 });
    return best;
  }, expect: 4,
  quiz: [['What’s the direction from (1, 1) to (7, −3)?', ['(6, −4)', '(3, −2)', '(−3, 2)'], 1, 'The step is (6, −4), and the gcd is 2.'],
    ['You want to check whether a/b = c/d, without dividing. How?', ['a · d == b · c', 'a · c == b · d', 'a − c == b − d'], 0, 'Multiply crosswise. That’s exact, as long as b and d aren’t 0.']],
  practice: [[2280, 'Minimum Lines to Represent a Line Chart', 'minimum-lines-to-represent-a-line-chart', 'Medium'], [2001, 'Number of Pairs of Interchangeable Rectangles', 'number-of-pairs-of-interchangeable-rectangles', 'Medium'], [593, 'Valid Square', 'valid-square', 'Medium'], [447, 'Number of Boomerangs', 'number-of-boomerangs', 'Medium']],
},
{
  id: 'walk-to-the-nearest-point', emoji: '🚶', name: 'Walk to the nearest point', group: 'Points and shapes',
  signal: 'Does a circle touch a rectangle?', lc: [1401, 'Circle and Rectangle Overlapping', 'circle-and-rectangle-overlapping', 'Medium'],
  idea: ['Does the circle touch the rectangle? You can start listing cases: the center is inside, the circle crosses the left side, it only touches a corner, … There are nine cases, and one of them is always forgotten.',
    'Ask a single question instead: **which point of the rectangle is closest to the center**? If it’s within the radius, they touch. Otherwise, all the other points are even farther away.',
    'And you find this point with almost no work: take the center, and push it into the rectangle, for x and y **separately**. If x is too small, take the left side. If it’s too large, take the right side. Otherwise, leave it. That’s called **clamping**, and it replaces all nine cases.'],
  track: 'The point of the rectangle that’s closest to the center.', step: '`min(max(low, nearest_x), high)` pushes the nearest x into the range.', why: 'If even the closest point is outside the circle, all of them are.', cost: 'O(1).',
  problem: 'A circle has the center (1, 5) and the radius 2. A rectangle goes from (2, 1) to (6, 4). Do they have at least one point in common?',
  trap: 'Compare the **squares**: dx² + dy² with radius². Then you need no square root, and nothing is rounded.',
  code: `def checkOverlap(radius, xCenter, yCenter,
                 x1, y1, x2, y2):
    nearest_x = min(max(x1, xCenter), x2)  # push it inside¤x
    nearest_y = min(max(y1, yCenter), y2)¤y
    dx, dy = nearest_x - xCenter, nearest_y - yCenter¤dist
    return dx * dx + dy * dy <= radius * radius¤dist`, jump: 'Next step ⏭',
  run(add) {
    const base = [{ poly: [[2, 1], [6, 1], [6, 4], [2, 4]], c: 'fa' }, { circ: [1, 5, 2], c: 'fb' }];
    const view = (more, o = {}) => plot([-1, 0, 7, 7], [...base, ...more, { dot: [1, 5], c: 'now' }], { h: 190 }) + facts({ Nearest: '–', ...o });
    add('x', 'The yellow point is the center of the circle. Where’s the **closest** point of the rectangle?', view([]), '');
    add('x', 'x is 1, but the rectangle begins at 2. So push x to **2**.', view([{ seg: [1, 5, 2, 5], c: 'hot' }, { dot: [2, 5], c: 'a' }], { Nearest: 'x = 2' }), '', { g: 1 });
    add('y', 'y is 5, but the rectangle ends at 4. So push y to **4**. The closest point is (2, 4).', view([{ seg: [1, 5, 2, 5], c: 'soft' }, { seg: [2, 5, 2, 4], c: 'hot' }, { dot: [2, 4], c: 'hit' }], { Nearest: '(2, 4)' }), '', { g: 1 });
    add('dist', 'The step is (1, −1), so the square of the distance is 1 + 1 = **2**. The square of the radius is **4**.', view([{ seg: [1, 5, 2, 4], c: 'hot' }, { dot: [2, 4], c: 'hit' }], { Nearest: '(2, 4)' }), '', { g: 1 });
    add('dist', '2 is at most 4, so **yes**, they overlap. No special cases at all. 🎉', view([{ seg: [1, 5, 2, 4], c: 'good' }, { dot: [2, 4], c: 'hit' }], { Nearest: '(2, 4)', Overlap: 'yes' }), '', { win: 1 });
    return true;
  }, expect: true,
  quiz: [['The center is (4, 2), and the rectangle goes from (2, 1) to (6, 4). What’s the closest point?', ['(2, 1)', '(4, 1)', '(4, 2)'], 2, 'The center is inside, so nothing is pushed. The distance is 0.'],
    ['How do you find the closest point on a **segment** of a number line, from 3 to 8, for x = 11?', ['8', '3', '11'], 0, 'min(max(3, 11), 8) = 8.']],
  practice: [[223, 'Rectangle Area', 'rectangle-area', 'Medium'], [836, 'Rectangle Overlap', 'rectangle-overlap', 'Easy'], [2249, 'Count Lattice Points Inside a Circle', 'count-lattice-points-inside-a-circle', 'Medium'], [1828, 'Queries on Number of Points Inside a Circle', 'queries-on-number-of-points-inside-a-circle', 'Medium']],
},
{
  id: 'always-turn-left', emoji: '🐑', name: 'Always turn left', group: 'Points and shapes',
  signal: 'The shortest fence around all the points', lc: [587, 'Erect the Fence', 'erect-the-fence', 'Hard'],
  idea: ['You want to put a rope around all the trees, as short as possible. Which trees does it touch? Your eye sees it immediately, but a program needs a rule. Here it is: if you walk along the fence, you **always turn left**, and never right.',
    'So how do you test if you turn left at b, when you come from a and go on to c? With the **cross product**: `(b − a) × (c − a)`. If it’s positive, it’s a left turn. Negative is a right turn, and 0 means straight on. That’s only two multiplications, no angles and no roots.',
    'Now sort the trees from left to right, and walk. If you’d have to turn right, the last tree was a mistake: it’s **inside**, so take it off the stack. That gives you the lower half of the fence. For the upper half, walk back in the same way. This is called the convex hull.'],
  track: 'A stack with the fence so far.', step: 'Cross product < 0 is a right turn, so take the last tree away.', why: 'At a right turn, the direct way runs outside of the last tree.', cost: 'O(n log n), for sorting.',
  problem: 'Which trees are on the shortest fence around all of them? Trees that lie exactly on the line count, too.',
  trap: 'Because trees **on the line** count, you remove only at < 0, and not at <= 0.',
  code: `def outerTrees(trees):
    def turn(a, b, c):  # > 0 is a left turn
        return ((b[0] - a[0]) * (c[1] - a[1])
                - (b[1] - a[1]) * (c[0] - a[0]))
    def half(points):
        fence = []
        for point in points:
            while len(fence) > 1 and turn(¤pop
                    fence[-2], fence[-1], point) < 0:¤pop
                fence.pop()  # a right turn¤pop
            fence.append(point)¤add
        return fence
    trees = sorted(map(tuple, trees))¤init
    lower, upper = half(trees), half(trees[::-1])¤init
    return list({*lower, *upper})¤done`, jump: 'Next tree ⏭',
  run(add) {
    const T = [[1, 1], [2, 0], [2, 2], [2, 4], [3, 3], [4, 2]], turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), nm = p => `(${p.join(', ')})`; let low = [];
    const segs = (F, c) => F.slice(1).map((p, i) => ({ seg: [...F[i], ...p], c }));
    const view = (F, p, gone = [], c = 'hot') => plot([0, 0, 5, 4], [...segs(low, 'good'), ...segs(F, c), ...gone.map(g => ({ seg: [...g, ...p], c: 'soft' })), ...T.map(q => ({ dot: q, c: q === p ? 'now' : gone.includes(q) ? 'bad' : F.includes(q) || low.includes(q) ? 'hit' : '' }))]) + facts({ 'On the fence': new Set([...F, ...low]).size });
    add('init', 'Six trees, sorted from left to right. First, we walk along the **bottom**, from left to right.', view([]), '');
    for (const up of [0, 1]) { const F = []; for (const p of up ? [...T].reverse() : T) { const gone = []; while (F.length > 1 && turn(F.at(-2), F.at(-1), p) < 0) gone.push(F.pop()); F.push(p); const z = F.length > 2 && turn(...F.slice(-3)) === 0; add(gone.length ? 'pop' : 'add', gone.length ? `To ${nm(p)}, we’d have to turn **right** at ${list(gone.map(nm))}. So ${gone.length > 1 ? 'these trees go' : 'this tree goes'} off the fence.` : F.length === 1 ? up ? `Now back along the **top**. We begin at ${nm(p)}.` : `We begin at ${nm(p)}.` : F.length === 2 ? `On to ${nm(p)}.` : z ? `To ${nm(p)}, it’s straight on. That’s allowed.` : `To ${nm(p)}, it’s a **left turn**. Good.`, view([...F], p, gone), '', gone.length || F.length === 1 ? { g: 1 } : {}); } if (!up) low = F; else { const all = T.filter(q => low.includes(q) || F.includes(q)); add('done', `Together, the two halves have **${all.length}** trees. Only (2, 2) stands inside. 🎉`, view(F, undefined, [], 'good'), '', { win: 1 }); return all; } }
  }, expect: [[1, 1], [2, 0], [2, 4], [3, 3], [4, 2]],
  quiz: [['a = (0, 0), b = (2, 0), c = (3, 1). Which way do you turn at b?', ['Right', 'Straight on', 'Left'], 2, '2 · 1 − 0 · 3 = 2, and that’s positive.'],
    ['What does the cross product tell you about the **triangle** a, b, c?', ['Its perimeter', 'Twice its area', 'Its largest angle'], 1, 'Take it without the sign, and divide by 2. So 0 means that all three are on one line.']],
  practice: [[812, 'Largest Triangle Area', 'largest-triangle-area', 'Easy'], [1453, 'Maximum Number of Darts Inside of a Circular Dartboard', 'maximum-number-of-darts-inside-of-a-circular-dartboard', 'Hard'], [1515, 'Best Position for a Service Centre', 'best-position-for-a-service-centre', 'Hard'], [335, 'Self Crossing', 'self-crossing', 'Hard']],
},
{
  id: 'the-diagonals-know', emoji: '✖️', name: 'The diagonals know', group: 'Points and shapes',
  signal: 'Find rectangles that can also be tilted', lc: [963, 'Minimum Area Rectangle II', 'minimum-area-rectangle-ii', 'Medium'],
  idea: ['You’re looking for four points that form a rectangle, and it may stand at any angle. If you try all groups of four, that’s n⁴. And for each one, you’d have to check the right angles.',
    'Look at the **two diagonals** instead. In a rectangle, they have the same center and the same length. And it’s also true the other way around: if two segments have the same center and the same length, their ends form a rectangle. Always, at any angle.',
    'So calculate the center and the length for each **pair of points**, and use them as a key. Two pairs in the same group are a rectangle, and you’re done. That’s the general recipe: find something that you can calculate for a **part**, and that must be equal for parts that fit together.'],
  track: 'For each (center, length): the pairs of points that have it.', step: 'Key = (x₁ + x₂, y₁ + y₂, length²). No halves, no roots.', why: 'Diagonals with the same center and length are always a rectangle.', cost: 'O(n²) pairs, plus the pairs that match.',
  problem: 'What’s the smallest area of a rectangle with four of these points as corners? It may be tilted. If there’s none, return 0.',
  trap: 'Don’t divide the center by 2. The **sum** is just as good as a key, and it stays a whole number.',
  code: `def minAreaFreeRect(points):
    same = defaultdict(list)¤pair
    for a, b in combinations(points, 2):
        center = a[0] + b[0], a[1] + b[1]¤pair
        dx, dy = a[0] - b[0], a[1] - b[1]¤pair
        length = dx * dx + dy * dy¤pair
        same[center, length].append((a, b))¤pair
    best = inf
    for pairs in same.values():
        for (a, _), (b, c) in combinations(pairs, 2):¤area
            # the right angle is at a¤area
            area = abs((b[0] - a[0]) * (c[1] - a[1])¤area
                       - (b[1] - a[1]) * (c[0] - a[0]))¤area
            best = min(best, area)¤area
    return best if best < inf else 0¤done`, jump: 'Next find ⏭',
  run(add) {
    const A = [[1, 0], [4, 1], [0, 3], [3, 4], [4, 4]], S = new Map(), nm = p => `(${p.join(', ')})`, prs = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) prs.push([i, j]);
    const view = (now, rect) => plot([0, 0, 5, 5], [...(rect ? [{ poly: [A[0], A[1], A[3], A[2]], c: 'fh' }] : []), ...(now || []).map(([i, j], k) => ({ seg: [...A[i], ...A[j]], c: k ? 'good' : 'hot' })), ...A.map((p, i) => ({ dot: p, c: (now || []).some(q => q.includes(i)) ? 'now' : '' }))]);
    const mem = () => panel('✖️', 'Sum of the two points, and length²', chips([...S].map(([k, v]) => [k, v.length > 1 ? '2 pairs' : undefined, v.length > 1 ? 'on' : ''])));
    add('pair', 'Five points, so ten pairs. For each one, we calculate the center and the length.', view(), mem()); let hit;
    for (const [i, j] of prs) { const [a, b] = [A[i], A[j]], c = `${a[0] + b[0]}, ${a[1] + b[1]} | ${(a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2}`, old = S.get(c) || []; S.set(c, [...old, [i, j]]); if (old.length) hit = [[i, j], old[0]]; add('pair', old.length ? `${nm(a)} and ${nm(b)}: the same key as ${nm(A[old[0][0]])} and ${nm(A[old[0][1]])}. **A match!**` : `${nm(a)} and ${nm(b)}: the sum is (${a[0] + b[0]}, ${a[1] + b[1]}), and the length² is ${c.split('| ')[1]}. That one is new.`, view([[i, j], ...old]), mem(), old.length ? { g: 1 } : {}); }
    add('area', 'These two are the diagonals of a rectangle. The cross product at one corner gives the area: 3 · 3 − 1 · (−1) = **10**.', view(hit, 1) + facts({ Area: 10 }), mem(), { g: 1 });
    add('done', 'There’s only this one, so the answer is **10**. 🎉', view(hit, 1) + facts({ Area: 10 }), mem(), { win: 1 });
    return 10;
  }, expect: 10,
  quiz: [['Two segments have the same center, but **different** lengths. What do their ends form?', ['A parallelogram', 'A rectangle', 'Nothing special'], 0, 'The same center is enough for a parallelogram. For the right angles, you need the same length, too.'],
    ['How do you recognize a **square** by its diagonals?', ['The same center and length', 'They’re parallel to the axes', 'The same center and length, and a right angle between them'], 2, 'A rectangle with diagonals that are perpendicular to each other is a square.']],
  practice: [[939, 'Minimum Area Rectangle', 'minimum-area-rectangle', 'Medium'], [593, 'Valid Square', 'valid-square', 'Medium'], [2013, 'Detect Squares', 'detect-squares', 'Medium'], [447, 'Number of Boomerangs', 'number-of-boomerangs', 'Medium']],
},
{
  id: 'turn-the-map', emoji: '🗺️', name: 'Turn the map', group: 'Points and shapes',
  signal: 'The largest distance |dx| + |dy|', lc: [3102, 'Minimize Manhattan Distances', 'minimize-manhattan-distances', 'Hard'],
  idea: ['The Manhattan distance is |dx| + |dy|, like walking through a city with square blocks. You’re looking for the two points that are **farthest apart**. Comparing all the pairs takes n² steps. The absolute values are the problem: they mix the two points together.',
    'Now turn the map by 45 degrees! Instead of x and y, use **u = x + y** and **v = x − y**. Then the distance is simply the larger one of |du| and |dv|. And the largest |du| is easy: the largest u minus the smallest u.',
    'So you only need four numbers: the min and the max of u and v. No pairs at all! Here, you may also remove one point. Only the **outermost** ones are worth it, so there are at most four candidates. If |dx| + |dy| bothers you, think of x + y and x − y.'],
  track: 'x + y and x − y for each point.', step: '|dx| + |dy| = max(|du|, |dv|).', why: '|a| + |b| is the larger one of |a + b| and |a − b|.', cost: 'O(n).',
  problem: 'Remove exactly one point, so that the largest Manhattan distance between two of the others is as small as possible. How large is it then? Here: (3, 10), (5, 15), (10, 2) and (4, 4).',
  trap: 'Removing a point in the **middle** never helps, because the outermost ones stay.',
  code: `def minimumDistance(points):
    plus = [x + y for x, y in points]¤turn
    minus = [x - y for x, y in points]¤turn
    def largest(skip):  # without this point¤try
        best = 0¤try
        for line in plus, minus:¤try
            rest = line[:skip] + line[skip + 1:]¤try
            best = max(best, max(rest) - min(rest))¤try
        return best¤try
    outer = {line.index(end(line))¤outer
             for line in (plus, minus)¤outer
             for end in (min, max)}¤outer
    return min(map(largest, outer))¤done`, jump: 'Next point ⏭',
  run(add) {
    const A = [[3, 10], [5, 15], [10, 2], [4, 4]], N = 'ABCD', U = A.map(([x, y]) => x + y), V = A.map(([x, y]) => x - y), R = {}, sp = (L, s) => { const r = L.filter((_, i) => i !== s); return Math.max(...r) - Math.min(...r); };
    const view = (st, s = -1, ends = []) => plot([0, 0, 15, 15], A.map((p, i) => ({ dot: p, c: i === s ? 'bad' : ends.includes(i) ? 'a' : '', t: N[i] })), { h: 130, every: 3 }) + [['x + y', U], ['x − y', V]].map(([l, L], k) => row(L.map(v => st ? num(v) : ''), { label: l, max: 52, names: k ? [...N] : undefined, cls: i => !st ? 'ghost slim' : i === s ? 'bad slim' : s >= 0 && [Math.max, Math.min].some(f => L[i] === f(...L.filter((_, q) => q !== s))) ? 'now slim' : ends.length && [Math.max, Math.min].some(f => L[i] === f(...L)) ? 'a slim' : 'slim' })).join('') + facts({ 'Smallest so far': Object.keys(R).length ? Math.min(...Object.values(R)) : '–' });
    add('turn', 'Four points in the city. Which two are farthest apart, if you walk only along the streets?', view(0), '');
    add('turn', 'Turn the map: for each point, calculate **x + y** and **x − y**. A is 3 + 10 = 13, and 3 − 10 = −7.', view(1), '', { g: 1 });
    add('outer', 'Only the outermost ones count (blue). In the first row, that’s D and B, and in the second one, B and C. So we never have to try A.', view(1, -1, [1, 2, 3]), '', { g: 1 });
    for (const s of [1, 2, 3]) { const u = sp(U, s), v = sp(V, s); R[s] = Math.max(u, v); add('try', `**Without ${N[s]}**: the first row has the width ${u}, and the second one ${v}. So the largest distance is **${R[s]}**.`, view(1, s), '', { g: 1 }); }
    const b = Math.min(...Object.values(R)); add('done', `It’s best to remove C. Then the largest distance is **${b}**. 🎉`, view(1, 2), '', { win: 1 });
    return b;
  }, expect: 12,
  quiz: [['A = (1, 1) and B = (4, 3). What are |du| and |dv|, and what’s the distance?', ['3 and 2, distance 5', '5 and 1, distance 5', '5 and 1, distance 6'], 1, 'u goes from 2 to 7, and v from 0 to 1. The larger one is 5 = 3 + 2.'],
    ['In chess, a king needs **max(|dx|, |dy|)** moves. How do you get the opposite, from max to a sum?', ['Turn the map again', 'It’s impossible', 'Square everything'], 0, 'It’s the same turn in the other direction, with x = (u + v) / 2 and y = (u − v) / 2.']],
  practice: [[1131, 'Maximum of Absolute Value Expression', 'maximum-of-absolute-value-expression', 'Medium'], [1030, 'Matrix Cells in Distance Order', 'matrix-cells-in-distance-order', 'Easy'], [2849, 'Determine if a Cell Is Reachable at a Given Time', 'determine-if-a-cell-is-reachable-at-a-given-time', 'Medium'], [1266, 'Minimum Time Visiting All Points', 'minimum-time-visiting-all-points', 'Easy']],
},
{
  id: 'unfold-the-mirrors', emoji: '🪞', name: 'Unfold the mirrors', group: 'Points and shapes',
  signal: 'Something bounces off the walls', lc: [858, 'Mirror Reflection', 'mirror-reflection', 'Medium'],
  idea: ['A ray of light flies through a square room with mirrors on the walls. It’s reflected again and again, until it hits a corner. You could simulate each bounce, with directions and heights. That’s fiddly, and easy to get wrong.',
    'Don’t fold the ray, **unfold the room**! At each mirror, imagine that the light simply goes straight on, into a mirrored copy of the room. Then the zigzag becomes a single **straight line** through a big grid of rooms.',
    'It hits a corner when its height is a multiple of the room’s size: that’s the least common multiple. After that, you only need to know if the number of rooms is **even or odd**, because each second copy is mirrored. The same trick helps with billiard balls, and with ants that bump into each other.'],
  track: 'How many rooms high and how many rooms wide the line is when it hits a corner.', step: 'Straight on into the mirrored room, instead of bouncing back.', why: 'A reflected ray has the same path as a straight one in the mirrored room.', cost: 'O(log p), for the gcd.',
  problem: 'A room is p wide and p high. A ray starts at the bottom left, and first hits the right wall at height q. In the other corners there are sensors: 0 at the bottom right, 1 at the top right, 2 at the top left. Which one does it hit first? Here: p = 3 and q = 2.',
  trap: 'Divide by the **gcd** first. Otherwise, you find a later corner, and not the first one.',
  code: `def mirrorReflection(p, q):
    shared = gcd(p, q)
    wide, high = p // shared, q // shared  # in rooms¤go
    if high % 2 == 0:  # at the bottom¤done
        return 0¤done
    return 1 if wide % 2 else 2  # right or left¤done`, jump: 'Next room ⏭',
  run(add) {
    const P = 3, Q = 2;
    const view = (k, end) => plot([0, 0, 9, 6], [...range(0, 2).flatMap(i => [0, 1].map(j => ({ poly: [[3 * i, 3 * j], [3 * i + 3, 3 * j], [3 * i + 3, 3 * j + 3], [3 * i, 3 * j + 3]], c: (i + j) % 2 ? 'fd' : 'fa0' }))), { seg: [0, 0, P * k, Q * k], c: 'hot' }, ...range(1, k).map(i => ({ dot: [P * i, Q * i], c: i === k ? end ? 'hit' : 'now' : '' })), { dot: [0, 0], c: 'a' }]) + facts({ Wide: k, High: k * Q % P ? `${Math.floor(k * Q / P)} and ${k * Q % P}/3` : k * Q / P });
    add('go', 'At the bottom left is the real room, and all the others are **mirrored copies**. The light simply flies straight on.', view(1), '');
    add('go', 'The first mirror was at height 2. In the next room, the ray goes on, and reaches the next wall at height **4**.', view(2), '', { g: 1 });
    add('go', 'After three rooms, the height is **6**. That’s a multiple of 3, so it’s a **corner**.', view(3), '', { g: 1 });
    add('done', '2 rooms high is even, so in the real room, we’re at the **bottom**.', view(3), '', { g: 1 });
    add('done', '3 rooms wide is odd, so we’re on the **right**. At the bottom right is the sensor **0**. 🎉', view(3, 1) + facts({ Sensor: 0 }), '', { win: 1 });
    return 0;
  }, expect: 0,
  quiz: [['p = 2 and q = 1. Which sensor does the ray hit?', ['0', '2', '1'], 1, '1 room high is odd, so at the top. 2 rooms wide is even, so on the left.'],
    ['Ants walk along a stick, and turn around when they meet. When does the last one fall off?', ['You must simulate it', 'It’s different each time', 'As if they walked through each other'], 2, 'If you can’t tell the ants apart, turning around looks the same as walking on.']],
  practice: [[1041, 'Robot Bounded In Circle', 'robot-bounded-in-circle', 'Medium'], [2069, 'Walking Robot Simulation II', 'walking-robot-simulation-ii', 'Medium'], [365, 'Water and Jug Problem', 'water-and-jug-problem', 'Medium'], [1823, 'Find the Winner of the Circular Game', 'find-the-winner-of-the-circular-game', 'Medium']],
},
// ------------------------------------------------------------------ primes and divisors
{
  id: 'cross-out-from-the-square', emoji: '🕳️', name: 'Cross out from the square', group: 'Primes and divisors',
  signal: 'All the primes up to n', lc: [204, 'Count Primes', 'count-primes', 'Medium'],
  idea: ['Is a number prime? If you test each one on its own, you divide the whole time. It’s better the other way around: don’t ask each number for its divisors. Let each prime **cross out its multiples**. Whatever is left over at the end is prime.',
    'For the 5, you could begin at 10. But 10 = 2 · 5 has already been crossed out by the 2, and 15 by the 3. The first new one is **5 · 5 = 25**. Every smaller multiple has a smaller factor, so somebody was there before you.',
    'That’s also why you can stop at **√n**: above it, the square is already too large. The whole thing takes hardly more than n steps. And you can keep more than yes or no in the table: for example, the smallest prime factor. Then you can factorize each number immediately.'],
  track: 'For each number: is it still not crossed out?', step: 'Cross out p·p, p·p + p, p·p + 2p, …', why: 'A smaller multiple k · p with k < p has already been crossed out by a factor of k.', cost: 'O(n log log n), almost n.',
  problem: 'How many primes are there **below** n? Here: n = 30.',
  trap: '0 and 1 are **not** primes. And n itself doesn’t count.',
  code: `def countPrimes(n):
    is_prime = [True] * n¤init
    is_prime[:2] = [False] * min(n, 2)¤init
    for num in range(2, isqrt(n) + 1):
        if is_prime[num]:¤cross
            multiples = range(num * num, n, num)¤cross
            is_prime[num*num::num] = [False] * len(multiples)¤cross
    return sum(is_prime)¤done`, jump: 'Next prime ⏭',
  run(add) {
    const n = 30, S = range(0, n - 1).map(i => i > 1);
    const view = (p, ch = [], end) => grid(range(0, 4).map(r => range(0, 5).map(c => r * 6 + c)), (r, c) => { const v = r * 6 + c; return v === p ? 'now' : ch.includes(v) ? 'a' : S[v] ? end ? 'hit' : '' : 'dim'; }, 44) + facts({ Left: S.filter(Boolean).length });
    add('init', 'The numbers from 0 to 29. The 0 and the 1 are gone right away.', view(), '');
    for (const p of [2, 3, 5]) { const ch = range(p * p, n - 1).filter(v => v % p === 0), old = ch.filter(v => !S[v]); ch.forEach(v => S[v] = false); add('cross', p === 5 ? `The **5** begins at 25. That’s the only new one: 10, 15 and 20 are already gone.` : `The **${p}** is prime. Cross out from ${p} · ${p} = **${p * p}** on, in steps of ${p}.${old.length ? ` Some of them, like ${old[0]}, are already gone.` : ''}`, view(p, ch), '', { g: 1 }); if (p === 3) add('cross', 'The 4 is crossed out, so it isn’t prime. **Skip it.** The 2 has already done its work.', view(4), ''); }
    const c = S.filter(Boolean).length; add('done', `6 · 6 is more than 30, so we’re done. There are **${c}** primes. 🎉`, view(-1, [], 1), '', { win: 1, g: 1 });
    return c;
  }, expect: 10,
  quiz: [['Which is the first number that **only the 7** crosses out?', ['14', '49', '21'], 1, '14 = 2 · 7 and 21 = 3 · 7 are already gone.'],
    ['You need the primes up to 1,000,000. Which primes have to cross out?', ['Those up to 1,000', 'All of them', 'Those up to 500,000'], 0, '1,000² = 1,000,000. Every number with two factors has one of at most 1,000.']],
  practice: [[2523, 'Closest Prime Numbers in Range', 'closest-prime-numbers-in-range', 'Medium'], [2601, 'Prime Subtraction Operation', 'prime-subtraction-operation', 'Medium'], [2521, 'Distinct Prime Factors of Product of Array', 'distinct-prime-factors-of-product-of-array', 'Medium'], [1175, 'Prime Arrangements', 'prime-arrangements', 'Easy']],
},
{
  id: 'ask-the-multiples', emoji: '🎼', name: 'Ask the multiples', group: 'Primes and divisors',
  signal: 'Which numbers can be a gcd?', lc: [1819, 'Number of Different Subsequences GCDs', 'number-of-different-subsequences-gcds', 'Hard'],
  idea: ['How many **different gcds** do all the subsequences of a list have? There are 2ⁿ subsequences. But the results are small: each gcd is at most as large as the largest number. So turn the question around: for each g, is it the gcd of **some** subsequence?',
    'If g is a gcd, all the chosen numbers are **multiples of g**. And it does no harm to take all the multiples that are there: the gcd can only get smaller, and never below g. So look only at g, 2g, 3g, … and calculate one gcd.',
    'Isn’t that slow, for each g all of its multiples? No! n/1 + n/2 + n/3 + … is only about **n · log n**. Remember that: a loop over all g with an inner loop over the multiples is harmless. It’s one of the most useful patterns in number theory.'],
  track: 'For each g: the gcd of all its multiples in the list.', step: 'Go through the `divisor`, its double, its triple, … with `range(divisor, largest + 1, divisor)`.', why: 'More multiples of g make the gcd smaller, but it always stays a multiple of g.', cost: 'O(m log m) for the largest number m.',
  problem: 'Take any subsequence, and calculate its gcd. How many different results are possible? Here: `[6, 4, 3]`.',
  trap: 'Begin with **0**, because gcd(0, x) = x. With 1, everything would be 1.',
  code: `def countDifferentSubsequenceGCDs(nums):
    numbers, largest = set(nums), max(nums)¤init
    total = 0¤init
    for divisor in range(1, largest + 1):
        shared = 0¤ask
        for multiple in range(divisor, largest + 1, divisor):¤ask
            if multiple in numbers:¤ask
                shared = gcd(shared, multiple)¤ask
        total += shared == divisor¤ask
    return total¤done`, jump: 'Next gcd ⏭',
  run(add) {
    const A = [6, 4, 3], R = Array(6).fill(''); let t = 0;
    const view = (g = 0, ms = []) => row(range(1, 6).map(v => A.includes(v) ? v : '·'), { label: 'What’s in the list?', max: 46, cls: i => ms.includes(i + 1) ? 'now' : g && (i + 1) % g === 0 ? 'a' : A.includes(i + 1) ? '' : 'dim' }) + row(R, { label: 'Is it a gcd?', max: 46, names: range(1, 6), cls: i => i + 1 === g ? R[i] === '✓' ? 'hit' : 'bad' : R[i] ? '' : 'ghost' }) + facts({ Total: t });
    add('init', 'The largest number is 6, so only 1 to 6 can be a gcd. We ask **each one**.', view(), '');
    for (let g = 1; g < 7; g++) { const ms = A.filter(x => x % g === 0).sort((x, y) => x - y), v = ms.reduce((x, y) => gcd(x, y), 0); R[g - 1] = v === g ? '✓' : '✗'; if (v === g) t++; add('ask', ms.length ? `**${g}**: ${ms.length > 1 ? `its multiples in the list are ${list(ms)}. Their gcd is **${v}**` : `its only multiple in the list is the ${ms[0]}, so the gcd is **${v}**`}${v === g ? ', so yes.' : `, and not ${g}. **No.**`}` : `**${g}**: none of its multiples is in the list. **No.**`, view(g, ms), '', { g: 1 }); }
    add('done', `**${t}** different gcds are possible. 🎉`, view(), '', { win: 1 });
    return t;
  }, expect: 5,
  quiz: [['How many steps does it take to visit all the multiples of all the numbers up to 1,000,000?', ['About 14 million', 'About 1,000 million', 'About 1 million'], 0, '1,000,000 · ln(1,000,000) is about 14 million.'],
    ['The list has 12 and 18, but no other multiple of 3. Is **3** a possible gcd?', ['Yes, 3 divides both', 'Only with the 1', 'No, their gcd is 6'], 2, 'All the multiples together give 6. So it never gets down to 3.']],
  practice: [[3312, 'Sorted GCD Pair Queries', 'sorted-gcd-pair-queries', 'Hard'], [3164, 'Find the Number of Good Pairs II', 'find-the-number-of-good-pairs-ii', 'Medium'], [2447, 'Number of Subarrays With GCD Equal to K', 'number-of-subarrays-with-gcd-equal-to-k', 'Medium'], [1627, 'Graph Connectivity With Threshold', 'graph-connectivity-with-threshold', 'Hard']],
},
{
  id: 'only-the-gcd-with-k', emoji: '🧩', name: 'Only the gcd with k', group: 'Primes and divisors',
  signal: 'Is the product divisible by k?', lc: [2183, 'Count Array Pairs Divisible by K', 'count-array-pairs-divisible-by-k', 'Hard'],
  idea: ['Count the pairs whose product is divisible by k. For sums, you’d use the remainder: 3 needs a partner with remainder k − 3. But with products, there are **many** partners that fit. So the remainder isn’t the right idea.',
    'Think of puzzle pieces: k = 6 needs a 2 and a 3. The number 4 brings the 2, and 9 brings the 3. Whatever else they have doesn’t matter. What x brings to k is exactly **gcd(x, k)**. So replace each number with it.',
    'How many different values are there now? Only the **divisors of k**, and even for k = 100,000 there are at most 128. So count how often each divisor occurs, and compare the new number with those few groups. Always ask: which part of the number does the question really **need**?'],
  track: 'How often each gcd(x, k) has occurred.', step: 'x · y is divisible by k if and only if gcd(x, k) · gcd(y, k) is.', why: 'Factors that k doesn’t need never help.', cost: 'O(n · number of divisors of k).',
  problem: 'Count the pairs i < j where `nums[i] · nums[j]` is divisible by k. Here: `[4, 9, 5, 12, 2]` and k = 6.',
  trap: 'First **count** the partners, and then enter the number itself. Otherwise, it becomes its own partner.',
  code: `def countPairs(nums, k):
    count, total = Counter(), 0¤init
    for num in nums:
        shared = gcd(num, k)  # what num brings to k¤go
        for earlier, times in count.items():¤go
            if shared * earlier % k == 0:¤go
                total += times¤go
        count[shared] += 1¤go
    return total¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [4, 9, 5, 12, 2], K = 6, C = new Map(); let t = 0;
    const view = (i, ok = []) => row(A, { label: 'The numbers', max: 48, cls: j => j === i ? 'now' : ok.includes(gcd(A[j], K)) && j < i ? 'hit' : j < i ? 'dim' : '' }) + row(A.map((x, j) => j <= i ? gcd(x, K) : ''), { label: 'What they bring to 6', max: 48, cls: j => j > i || i < 0 ? 'ghost' : j === i ? 'now' : ok.includes(gcd(A[j], K)) ? 'hit' : '' }) + facts({ Pairs: t });
    const mem = () => panel('🧩', 'How often each part has come', chips([...C].map(([k, v]) => [k, `${v}×`])));
    add('init', 'k = 6 has the divisors 1, 2, 3 and 6. Each number can bring only **one of these four**.', view(-1), mem());
    A.forEach((x, i) => { const g = gcd(x, K), ok = [...C.keys()].filter(d => d * g % K === 0), n = ok.reduce((s, d) => s + C.get(d), 0); t += n; add('go', `**${x}** brings gcd(${x}, 6) = **${g}**. ${!i ? 'There’s nobody before it.' : n ? `It fits with ${list(ok.map(d => `the ${d}`))}. That’s ${s1(n, 'pair')}.` : 'Nobody before it has the missing part.'}`, view(i, ok), mem(), { g: 1 }); C.set(g, (C.get(g) || 0) + 1); });
    add('done', `There are **${t}** pairs. 🎉`, view(4), mem(), { win: 1 });
    return t;
  }, expect: 6,
  quiz: [['k = 12, and x = 8. What must the partner bring at least?', ['12', '3', '2'], 1, 'gcd(8, 12) = 4, and 4 · 3 = 12.'],
    ['When is the **sum** of two numbers divisible by k?', ['If their gcds with k fit', 'If both are divisible by k', 'If their remainders add up to 0 or k'], 2, 'For sums, the remainder is what counts, and for products, the gcd.']],
  practice: [[1497, 'Check If Array Pairs Are Divisible by k', 'check-if-array-pairs-are-divisible-by-k', 'Medium'], [1010, 'Pairs of Songs With Total Durations Divisible by 60', 'pairs-of-songs-with-total-durations-divisible-by-60', 'Medium'], [3164, 'Find the Number of Good Pairs II', 'find-the-number-of-good-pairs-ii', 'Medium'], [2453, 'Destroy Sequential Targets', 'destroy-sequential-targets', 'Medium']],
},
{
  id: 'what-the-gcd-can-build', emoji: '⚓', name: 'What the gcd can build', group: 'Primes and divisors',
  signal: 'Add and subtract given numbers until it fits', lc: [1250, 'Check If It Is a Good Array', 'check-if-it-is-a-good-array', 'Hard'],
  idea: ['You may take each number as often as you like, and add or subtract it. Can you get exactly **1**? The search is endless, because there’s no limit on how often you take a number.',
    'With 6 and 10, you can get 2: for example, 2 · 6 − 10. But never 1, because both are even, and even numbers only ever give even ones. In general: you can build **exactly the multiples of the gcd**, and nothing else. That’s an old theorem by Bézout.',
    'So the endless search is just one gcd! It’s 1 if and only if you can build 1, and then you can build everything. The same idea solves the riddle of the **two water jugs**: with jugs of 3 and 5 liters, you can measure 1, 2, 3, … up to 8 liters, and with 4 and 6, only the even amounts.'],
  track: 'The gcd of all the numbers so far.', step: 'With a and b, you can build exactly the multiples of gcd(a, b).', why: 'Euclid only ever subtracts, and at the end, the gcd is left over.', cost: 'O(n + log max).',
  problem: 'Choose some of the numbers, multiply each by any whole number (also negative), and add them. Can the result be 1? Here: `[6, 10, 15]`.',
  trap: 'No **two** of them need to have the gcd 1. Here, only all three together do it.',
  code: `def isGoodArray(nums):
    shared = 0¤init
    for num in nums:
        shared = gcd(shared, num)  # all we can build¤go
    return shared == 1¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [6, 10, 15], how = ['alone, it gives only 6, 12, 18, …', 'With 6 and 10, you get 2 = 2 · 6 − 10. So you can build **all the even numbers**.', 'Now you have 2 and 15: 15 − 7 · 2 = **1**. So you can build everything!']; let g = 0;
    const view = i => row(A, { label: 'The numbers', max: 52, cls: j => j === i ? 'now' : j < i ? 'hit' : '' }) + lab('What you can build from 1 to 12') + grid([range(1, 6), range(7, 12)], (r, c) => g && (r * 6 + c + 1) % g === 0 ? 'hit' : 'dim', 44) + facts({ gcd: g });
    add('init', 'We don’t have a number yet, so we can’t build anything.', view(-1), '');
    A.forEach((x, i) => { const o = g; g = gcd(g, x); add('go', `**${x}**${i ? ' comes' : ''}: ${i ? `gcd(${o}, ${x}) = **${g}**. ` : ''}${how[i]}`, view(i), '', { g: 1 }); });
    add('done', 'The gcd is 1, so **yes**. Written out: 15 − 7 · (2 · 6 − 10) = 15 − 14 = **1**. 🎉', view(3) + facts({ Possible: 'yes' }), '', { win: 1 });
    return g === 1;
  }, expect: true,
  quiz: [['You have jugs of 6 and 9 liters. Which amount can you measure?', ['3 liters', '4 liters', '1 liter'], 0, 'gcd(6, 9) = 3, so only 3, 6, 9, …'],
    ['The gcd is 1, and negative counts are allowed. What’s the largest amount that you **can’t** build?', ['The product of the numbers', 'The largest number', 'There’s none, you can build all of them'], 2, 'If you can build 1, you can also build 2 · 1, 3 · 1, and so on.']],
  practice: [[365, 'Water and Jug Problem', 'water-and-jug-problem', 'Medium'], [2543, 'Check if Point Is Reachable', 'check-if-point-is-reachable', 'Hard'], [2607, 'Make K-Subarray Sums Equal', 'make-k-subarray-sums-equal', 'Medium'], [2654, 'Minimum Number of Operations to Make All Array Elements Equal to 1', 'minimum-number-of-operations-to-make-all-array-elements-equal-to-1', 'Medium']],
},
{
  id: 'count-the-fives', emoji: '🖐️', name: 'Count the fives', group: 'Primes and divisors',
  signal: 'Zeros at the end of n!', lc: [793, 'Preimage Size of Factorial Zeroes Function', 'preimage-size-of-factorial-zeroes-function', 'Hard'],
  idea: ['How many zeros does 100! have at the end? The number has 158 digits, and for 1,000,000,000! you can’t even write it down. But a zero comes from a factor 10, and that’s **2 · 5**.',
    'There are more than enough twos, because every second number brings one. So the **fives** decide. Every fifth number brings one, every 25th brings a second one, every 125th a third one. So: n/5 + n/25 + n/125 + …, each rounded down. For a billion, that’s only 13 steps.',
    'Now the question turned around: for how many n does n! have **exactly k zeros**? The count grows only at multiples of 5, so it stays the same for five numbers in a row. But at 25, it jumps by 2, and one k is skipped. So the answer is always 5 or 0.'],
  track: 'The zeros of n!, without calculating n!.', step: 'zeros(n) = n // 5 + n // 25 + n // 125 + …', why: 'Each zero needs a 5 and a 2, and there are always enough twos.', cost: 'O(log² k), with binary search.',
  problem: 'For how many numbers n does n! end with exactly k zeros? Here: k = 5.',
  trap: '25 brings **two** fives, and 125 brings three. If you only calculate n // 5, you miss them.',
  code: `def preimageSizeFZF(k):
    def zeros(n):
        total = 0¤zeros
        while n:¤zeros
            n //= 5¤zeros
            total += n¤zeros
        return total¤zeros
    low, high = 0, 5 * (k + 1)
    while low < high:  # the first n with k zeros¤find
        mid = (low + high) // 2¤find
        if zeros(mid) < k:¤find
            low = mid + 1¤find
        else:¤find
            high = mid¤find
    return 5 if zeros(low) == k else 0¤done`, jump: 'Next multiple of 5 ⏭',
  run(add) {
    const N = [5, 10, 15, 20, 25, 30], F = [1, 1, 1, 1, 2, 1]; let z = 0; const Z = Array(6).fill('');
    const view = (i, end) => row(N, { label: 'n', max: 44, cls: j => j === i ? 'now' : '' }) + row(N.map((_, j) => j <= i ? F[j] : ''), { label: 'How many fives does n bring?', max: 44, cls: j => j > i ? 'ghost' : F[j] > 1 ? 'nb' : 'a' }) + row(Z, { label: 'Zeros at the end of n!', max: 44, cls: j => Z[j] === '' ? 'ghost' : end && (j === 3 || j === 4) ? 'bad' : j === i ? 'now' : '' }) + facts({ Zeros: z });
    add('zeros', 'Only the multiples of 5 can bring a new zero. So we look at 5, 10, 15, …', view(-1), '');
    N.forEach((n, i) => { z += F[i]; Z[i] = z; add('zeros', n === 25 ? `**25 = 5 · 5** brings two fives at once! So 25! has **${z}** zeros, and the 5 is **skipped**.` : `${n} brings a five. So ${n}! has **${z}** ${z > 1 ? 'zeros' : 'zero'}${i < 3 || i === 5 ? `, and so do the next four` : ', and so do 21! to 24!'}.`, view(i), '', { g: 1 }); });
    add('find', 'Now look for k = **5**. With binary search, we find the first n that has at least 5 zeros: that’s 25, but it has 6.', view(5, 1), '');
    add('done', 'So there’s **no** n with exactly 5 zeros, and the answer is **0**. For 4, it would be five numbers: 20 to 24. 🎉', view(5, 1) + facts({ 'How many n': 0 }), '', { win: 1, g: 1 });
    return 0;
  }, expect: 0,
  quiz: [['How many zeros does 100! have at the end?', ['20', '24', '25'], 1, '100 // 5 + 100 // 25 = 20 + 4.'],
    ['How often is the factor **3** in 20!?', ['6 times', '7 times', '8 times'], 2, '20 // 3 + 20 // 9 = 6 + 2.']],
  practice: [[172, 'Factorial Trailing Zeroes', 'factorial-trailing-zeroes', 'Medium'], [1175, 'Prime Arrangements', 'prime-arrangements', 'Easy'], [650, '2 Keys Keyboard', '2-keys-keyboard', 'Medium'], [2507, 'Smallest Value After Replacing With Sum of Prime Factors', 'smallest-value-after-replacing-with-sum-of-prime-factors', 'Medium']],
},
{
  id: 'there-is-only-one-way-back', emoji: '⏪', name: 'There’s only one way back', group: 'Primes and divisors',
  signal: 'Two choices in each step, but only one backward', lc: [780, 'Reaching Points', 'reaching-points', 'Hard'],
  idea: ['From (x, y), you may go to (x + y, y) or to (x, x + y). Can you get from the start to the target? Forward, there are two choices in each step, so 2ⁿ ways. But try it **backward**.',
    'You’re at (7, 12). Where do you come from? One of the two numbers was added, and the result is always the larger one. So it was the 12, and before it was 12 − 7 = 5. **There’s no choice!** Backward, the way is unique, and you simply have to walk it.',
    'With (1,000,000,000, 1), that would still be a billion steps, always minus 1. But subtracting the same number again and again is just **mod**. And look: that’s exactly Euclid’s algorithm for the gcd. If going forward branches, always look whether going back is unique.'],
  track: 'The target, going backward.', step: 'The larger one mod the smaller one jumps over many steps at once.', why: 'All the numbers are positive, so the larger one was the last sum.', cost: 'O(log max), like the gcd.',
  problem: 'Can you get from (sx, sy) to (tx, ty), if you replace one of the numbers with the sum of both in each step? Here: from (2, 3) to (45, 19).',
  trap: 'Mod could jump **past the start**. So stop when one number has arrived, and test the other one with a remainder.',
  code: `def reachingPoints(sx, sy, tx, ty):
    while tx > sx and ty > sy:
        if tx > ty:¤back
            tx %= ty¤back
        else:¤back
            ty %= tx¤back
    if tx == sx:  # only ty can still change¤end
        return ty >= sy and (ty - sy) % sx == 0¤end
    if ty == sy:¤end
        return tx >= sx and (tx - sx) % sy == 0¤end
    return False`, jump: 'One step back ⏭',
  run(add) {
    let x = 45, y = 19; const S = [2, 3], H = [[45, 19]];
    const view = (end) => `<div class="grid bt" style="grid-template-columns:repeat(2,minmax(0,86px))"><div class="cell hd">x</div><div class="cell hd">y</div>${range(0, 4).map(r => [0, 1].map(c => { const v = r === 4 ? S[c] : H[r]?.[c]; return `<div class="cell ${r === 4 ? end ? 'hit' : 'a' : v === undefined ? 'ghost' : r === H.length - 1 ? H[r][c] !== H[r - 1]?.[c] && r ? 'now' : '' : ''}">${v ?? ''}</div>`; }).join('')).join('')}</div>`;
    add('back', 'At the top is the target, and at the bottom, in blue, the start (2, 3). We go from the top to the bottom.', view(), '');
    while (x > S[0] && y > S[1]) { const a = Math.max(x, y), b = Math.min(x, y), q = Math.floor(a / b); if (x > y) x %= y; else y %= x; H.push([x, y]); add('back', `The ${a} is larger, so it was a sum. Subtract the ${b} as often as possible: ${a} mod ${b} = **${a % b}**${q > 1 ? `. That’s ${q} steps at once` : ''}.`, view(), '', { g: 1 }); }
    add('end', `x has arrived at **2**. From now on, only y may change, in steps of 2. From 5 down to 3, that’s exactly one step.`, view(), '', { g: 1 });
    add('end', 'It fits, so **yes**. 🎉', view(1) + facts({ Reachable: 'yes' }), '', { win: 1 });
    return true;
  }, expect: true,
  quiz: [['You’re at (9, 4). Which point were you at **before**?', ['(5, 4)', '(9, 5)', '(13, 4)'], 0, '9 is larger, so it was the sum: 9 − 4 = 5.'],
    ['Can you get from (2, 4) to (5, 7)?', ['Yes, in two steps', 'Only with luck', 'No'], 2, 'Backward: (5, 7), (5, 2), (3, 2), (1, 2). And the gcd never changes: here it’s 1, but for (2, 4) it’s 2.']],
  practice: [[2543, 'Check if Point Is Reachable', 'check-if-point-is-reachable', 'Hard'], [365, 'Water and Jug Problem', 'water-and-jug-problem', 'Medium'], [650, '2 Keys Keyboard', '2-keys-keyboard', 'Medium'], [592, 'Fraction Addition and Subtraction', 'fraction-addition-and-subtraction', 'Medium']],
},
{
  id: 'who-has-no-partner', emoji: '💡', name: 'Who has no partner?', group: 'Primes and divisors',
  signal: 'Is the number of divisors even or odd?', lc: [319, 'Bulb Switcher', 'bulb-switcher', 'Medium'],
  idea: ['There are n lamps, and all of them are off. In round 1, you press every switch, in round 2 every second one, in round 3 every third one, and so on. Which ones are on at the end? For n = 1,000,000,000, you can’t play it through.',
    'Look at a **single lamp**, number 12. It’s pressed in the rounds 1, 2, 3, 4, 6 and 12, so in each round that divides 12. And divisors come in **pairs**: 1 · 12, 2 · 6, 3 · 4. So it’s an even number of times, and it’s off again.',
    'When does a divisor have no partner? Only when it’s multiplied by **itself**, like 3 · 3 = 9. So exactly the square numbers stay on. How many of them are there up to n? The root of n, rounded down. The pairs are also why you only have to search for divisors up to **√n**.'],
  track: 'Nothing at all, just think about pairs.', step: 'd and n / d are partners, except if d · d = n.', why: 'Only square numbers have an odd number of divisors.', cost: 'O(1).',
  problem: 'In round i, every i-th lamp is switched. After n rounds, how many of the n lamps are on? Here: n = 12.',
  trap: 'Use `isqrt` and not `int(sqrt(n))`. With large numbers, sqrt can be **rounded up**.',
  code: `def bulbSwitch(n):
    # lamp x is pressed once per divisor¤look
    # d and x // d are a pair, so it's even¤pair
    # only for squares, one has no partner¤alone
    return isqrt(n)¤done`, jump: 'Next lamp ⏭',
  run(add) {
    const div = x => range(1, x).filter(d => x % d === 0);
    const view = (x, on, D = [], mid) => grid([range(1, 6), range(7, 12)], (r, c) => { const v = r * 6 + c + 1; return on.includes(v) ? 'hit' : v === x ? 'now' : ''; }, 44) + lab(x ? `The divisors of ${x}` : 'The divisors') + row(range(0, 5).map(i => D[i] ?? ''), { max: 44, cls: i => D[i] === undefined ? 'ghost' : D[i] === mid ? 'now' : ['a', 'nb', 'hit'][Math.min(i, D.length - 1 - i)] });
    add('look', 'Twelve lamps, and all of them are off. We ask each lamp on its own: **how often** are you pressed?', view(0, []), '');
    add('pair', `Lamp **12** is pressed in the rounds ${list(div(12))}. These are three pairs, so six times: it’s **off**.`, view(12, [], div(12)), '', { g: 1 });
    add('pair', `Lamp **7** is prime. It has only the pair 1 and 7, so it’s **off**.`, view(7, [], div(7)), '', { g: 1 });
    add('alone', `Lamp **9** has the divisors 1, 3 and 9. The **3 is its own partner**! So it’s three times, and the lamp is **on**.`, view(9, [9], div(9), 3), '', { g: 1 });
    add('alone', 'It’s the same for 1 and 4. Only the **square numbers** stay on.', view(4, [1, 4, 9], div(4), 2), '', { g: 1 });
    add('done', 'Up to 12, there are three squares, because √12 is about 3.46. So **3** lamps are on. 🎉', view(0, [1, 4, 9]) + facts({ On: 3 }), '', { win: 1 });
    return 3;
  }, expect: 3,
  quiz: [['How many lamps are on for n = 99?', ['10', '9', '49'], 1, '9 · 9 = 81 still fits, and 10 · 10 = 100 doesn’t.'],
    ['Which numbers have exactly **three** divisors?', ['All the square numbers', 'Every third number', 'Squares of primes'], 2, '1, p and p². For example 4, 9, 25 and 49. But 16 has five.']],
  practice: [[1492, 'The kth Factor of n', 'the-kth-factor-of-n', 'Medium'], [1390, 'Four Divisors', 'four-divisors', 'Medium'], [1362, 'Closest Divisors', 'closest-divisors', 'Medium'], [3233, 'Find the Count of Numbers Which Are Not Special', 'find-the-count-of-numbers-which-are-not-special', 'Medium']],
},
// ------------------------------------------------------------------ big numbers
{
  id: 'skip-whole-blocks', emoji: '📚', name: 'Skip whole blocks', group: 'Big numbers',
  signal: 'What’s in place n of a very long sequence?', lc: [400, 'Nth Digit', 'nth-digit', 'Medium'],
  idea: ['Write all the numbers one after the other: 123456789101112… Which digit is in place n? For n = 2,000,000,000, you can’t write down the whole string.',
    'But the sequence consists of **blocks** that you know well: there are 9 numbers with one digit, 90 with two, 900 with three. So the blocks have 9, 180, 2,700, … digits. Subtract whole blocks, as long as they fit. That’s at most nine steps.',
    'Then you’re in the right block, and there, all the numbers are **equally long**. So a division tells you which number it is, and the remainder tells you which digit. First the block, then the number, then the digit: you zoom in. You find the n-th permutation, or the n-th word, in just the same way.'],
  track: 'How many digits are left, and the first number of the block.', step: 'Whole blocks: 9 · 10ᵏ numbers with k + 1 digits each.', why: 'Inside a block, all the numbers have the same length, so you can divide.', cost: 'O(log n).',
  problem: 'Which digit is in place n of the endless sequence 123456789101112…? Here: n = 254.',
  trap: 'Divide **n − 1**, and not n, because the first number of the block has place 0.',
  code: `def findNthDigit(n):
    size, first = 1, 1¤init
    while n > 9 * first * size:¤skip
        n -= 9 * first * size¤skip
        size += 1¤skip
        first *= 10¤skip
    number = first + (n - 1) // size¤number
    return int(str(number)[(n - 1) % size])¤digit`, jump: 'Next step ⏭',
  run(add) {
    const B = [['1 to 9', 9], ['10 to 99', 180], ['100 to 999', 2700]], base = (i, gone) => row(B.map(b => b[1].toLocaleString('en-US')), { label: 'How many digits does each block have?', max: 88, names: B.map(b => b[0]), cls: k => k === i ? 'now' : k < gone ? 'dim' : '' });
    const view = (i, gone, n, near, hot, digit) => base(i, gone) + row(near ? [119, 120, 121, 122] : ['', '', '', ''], { label: 'Inside of the block', max: 62, cls: k => !near ? 'ghost' : k === hot ? 'now' : '' }) + row(digit ? ['1', '2', '1'] : ['', '', ''], { label: 'Inside of the number', max: 44, cls: k => !digit ? 'ghost' : k === 1 && digit > 1 ? 'hit' : '' }) + facts({ 'Digits left': n });
    add('init', 'We’re looking for place **254**. The blocks have 9, 180 and 2,700 digits.', view(-1, 0, 254), '');
    add('skip', '254 is more than 9, so skip the whole first block: 254 − 9 = **245**.', view(0, 0, 245), '', { g: 1 });
    add('skip', '245 is more than 180, so skip the second one, too: 245 − 180 = **65**.', view(1, 1, 65), '', { g: 1 });
    add('number', '65 fits into the third block. Each number has three digits: 64 ÷ 3 = **21**, remainder 1. So it’s number 100 + 21 = **121**.', view(2, 2, 65, 1, 2), '', { g: 1 });
    add('digit', 'The remainder is **1**. Counted from 0, that’s the second digit of 121, so a **2**. 🎉', view(2, 2, 65, 1, 2, 2) + facts({ Digit: 2 }), '', { win: 1, g: 1 });
    return 2;
  }, expect: 2,
  quiz: [['How many digits do all the numbers from 1 to 99 have together?', ['180', '189', '198'], 1, '9 with one digit, and 90 · 2 = 180.'],
    ['You want the 500th **word** in a sorted list of all three-letter words from aaa to zzz. What do you do first?', ['500 ÷ 676, that’s the first letter', 'Write down all of them', '500 ÷ 3, that’s the word'], 0, 'Each first letter has a block of 26 · 26 = 676 words. So it’s an a.']],
  practice: [[168, 'Excel Sheet Column Title', 'excel-sheet-column-title', 'Easy'], [171, 'Excel Sheet Column Number', 'excel-sheet-column-number', 'Easy'], [233, 'Number of Digit One', 'number-of-digit-one', 'Hard'], [1154, 'Day of the Year', 'day-of-the-year', 'Easy']],
},
{
  id: 'peel-off-the-exponent', emoji: '🧅', name: 'Peel off the exponent', group: 'Big numbers',
  signal: 'A power with a gigantic exponent, mod m', lc: [372, 'Super Pow', 'super-pow', 'Medium'],
  idea: ['Calculate aᵇ mod 1337, but b has up to **2,000 digits**. The exponent doesn’t even fit into a normal number, so it comes as a list of digits.',
    'Go through the digits from left to right, just like reading a number: from 13, a 5 behind it makes 135 = 13 · 10 + 5. The same thing in the exponent: a¹³⁵ = **(a¹³)¹⁰ · a⁵**. So for each digit: take the result to the power of 10, and multiply by a to the power of the digit.',
    'And the numbers stay small, because you may take the remainder **after each multiplication**. For adding, subtracting and multiplying, that never changes the result. Only for **dividing**, it doesn’t work, and for that there’s the next trick.'],
  track: 'a to the power of the digits so far, mod 1337.', step: 'result¹⁰ · aᵈ for each new digit d.', why: '(10 · b + d) in the exponent means: to the power of 10, times aᵈ.', cost: 'O(number of digits).',
  problem: 'Calculate aᵇ mod 1337. The number b is given as a list of its digits. Here: a = 2 and b = 135.',
  trap: 'Take the mod after **each** step. In Java and C++, the numbers overflow otherwise. In Python, they only get slow.',
  code: `def superPow(a, b):
    MOD, result = 1337, 1¤init
    for digit in b:
        # pow(x, y, m) squares: O(log y) steps¤digit
        result = (pow(result, 10, MOD)¤digit
                  * pow(a, digit, MOD)) % MOD¤digit
    return result¤done`, jump: 'Next digit ⏭',
  run(add) {
    const D = [1, 3, 5], M = 1337, pw = (x, y) => { let r = 1; for (let i = 0; i < y; i++) r = r * x % M; return r; }, H = ['', '', '']; let r = 1, e = '';
    const view = i => row(D, { label: 'The digits of the exponent', max: 52, cls: j => j === i ? 'now' : j < i ? 'hit' : '' }) + row(H, { label: 'The result after each digit', max: 72, names: ['2¹', '2¹³', '2¹³⁵'], cls: j => H[j] === '' ? 'ghost' : j === i ? 'now' : '' }) + facts({ Result: r });
    add('init', 'We begin with **1**, that’s 2⁰.', view(-1), '');
    D.forEach((d, i) => { const o = r, p = pw(o, 10), q = 2 ** d; r = p * q % M; H[i] = r; e += d; add('digit', i ? `The **${d}**: ${o}¹⁰ mod 1337 = ${p}, times 2${'⁰¹²³⁴⁵'[d]} = ${q}. That’s ${(p * q).toLocaleString('en-US')}, and mod 1337 it’s **${r}**.` : `The **1**: 1¹⁰ · 2¹ = **2**.`, view(i), '', { g: 1 }); });
    add('done', `2¹³⁵ has 41 digits, but its remainder is simply **${r}**. 🎉`, view(3), '', { win: 1 });
    return r;
  }, expect: 960,
  quiz: [['You know a²⁴ = x. How do you get a²⁴⁷?', ['x · a⁷', 'x¹⁰ · a⁷', 'x⁷ · a¹⁰'], 1, '247 = 24 · 10 + 7.'],
    ['Where may you **not** simply take the remainder in between?', ['When adding', 'When multiplying', 'When dividing'], 2, '6 / 2 = 3. But mod 5, the 6 becomes a 1, and 1 / 2 isn’t a whole number.']],
  practice: [[50, 'Pow(x, n)', 'powx-n', 'Medium'], [1922, 'Count Good Numbers', 'count-good-numbers', 'Medium'], [1969, 'Minimum Non-Zero Product of the Array Elements', 'minimum-non-zero-product-of-the-array-elements', 'Medium'], [2550, 'Count Collisions of Monkeys on a Polygon', 'count-collisions-of-monkeys-on-a-polygon', 'Medium']],
},
{
  id: 'divide-by-multiplying', emoji: '🪄', name: 'Divide by multiplying', group: 'Big numbers',
  signal: 'A fraction, but mod 1,000,000,007', lc: [2514, 'Count Anagrams', 'count-anagrams', 'Hard'],
  idea: ['How many different ways are there to shuffle the letters of a word? n! divided by the factorial of each count: “too” has 3! / 2! = 3. But n is up to 100,000, so you must take everything mod p. And with remainders, you **can’t divide**.',
    'You don’t need to! Dividing by 2 is the same as multiplying by a half. And in the world of remainders, there’s a number that behaves **exactly like a half**. Mod 7, it’s the 4, because 2 · 4 = 8, and that’s 1 mod 7. It’s called the **inverse**.',
    'If p is prime, each number except 0 has one, and Python finds it with `pow(x, -1, p)`. In other languages, you calculate x^(p − 2), that’s a theorem by Fermat. So collect everything that’s above and below the fraction bar, and divide only **once, at the end**.'],
  track: 'The upper and the lower part of the fraction, each mod p.', step: '`pow(x, -1, p)` is the number that behaves like 1 / x.', why: 'x · x⁻¹ is 1 mod p, so it cancels out like a real fraction.', cost: 'O(n), plus one power.',
  problem: 'In how many ways can you shuffle the letters **inside** each word? The words stay in place. Here: `too hot`.',
  trap: 'This works only if x and p have no common factor. With a **prime** p, that’s always true for 0 < x < p.',
  code: `def countAnagrams(s):
    MOD = 10**9 + 7
    top = bottom = 1¤init
    for word in s.split():
        seen = Counter()¤word
        for i, letter in enumerate(word, 1):¤word
            seen[letter] += 1¤word
            top = top * i % MOD  # word length !¤word
            bottom = bottom * seen[letter] % MOD¤word
    return top * pow(bottom, -1, MOD) % MOD¤done`, jump: 'Next letter ⏭',
  run(add) {
    const W = ['too', 'hot'], L = [...'too hot']; let t = 1, b = 1;
    const view = (i, inv) => row(L.map(c => c === ' ' ? '' : c), { label: 'The letters', max: 36, cls: k => L[k] === ' ' ? 'none' : k === i ? 'now' : k < i ? 'dim' : '' }) + row(range(1, 6).map(x => inv ? x * 2 % 7 : ''), { label: 'Mod 7: which number, times 2, is 1?', max: 44, names: range(1, 6), cls: k => !inv ? 'ghost' : k === 3 ? 'hit' : '' }) + facts({ Top: t, Bottom: b });
    add('init', 'Above the bar go the lengths, and below it go the letters that are there **several times**.', view(-1), '');
    let i = 0; for (const w of W) { const S = {}; [...w].forEach((c, k) => { S[c] = (S[c] || 0) + 1; t *= k + 1; b *= S[c]; add('word', `**${c}** is letter ${k + 1} of its word, so times ${k + 1} above. ${S[c] > 1 ? `And it’s the **second** ${c}, so times ${S[c]} below.` : 'It’s new, so nothing changes below.'}`, view(i), '', k === 2 || S[c] > 1 ? { g: 1 } : {}); i++; }); i++; }
    add('done', 'Now 36 / 2, but without dividing. In a small world **mod 7**: 2 · 4 = 8, and that’s 1. So the **4** is the half!', view(9, 1), '', { g: 1 });
    add('done', 'Test: 36 is 1 mod 7, and 1 · 4 = 4. And the real result 18 is also 4 mod 7. It works!', view(9, 1), '');
    add('done', `With the large prime, it’s just the same: **${t / b}** ways. 🎉`, view(9, 1) + facts({ Ways: t / b }), '', { win: 1 });
    return t / b;
  }, expect: 18,
  quiz: [['What’s the inverse of 3 mod 7?', ['5', '4', '2'], 0, '3 · 5 = 15 = 2 · 7 + 1.'],
    ['Why doesn’t the 2 have an inverse mod **10**?', ['10 is too small', '2 is smaller than 10', '2 times anything is even, and never 1 mod 10'], 2, '2 and 10 share the factor 2. That’s why people like to calculate mod a prime.']],
  practice: [[1569, 'Number of Ways to Reorder Array to Get Same BST', 'number-of-ways-to-reorder-array-to-get-same-bst', 'Hard'], [1830, 'Minimum Number of Operations to Make String Sorted', 'minimum-number-of-operations-to-make-string-sorted', 'Hard'], [2954, 'Count the Number of Infection Sequences', 'count-the-number-of-infection-sequences', 'Hard'], [1359, 'Count All Valid Pickup and Delivery Options', 'count-all-valid-pickup-and-delivery-options', 'Hard']],
},
{
  id: 'bars-between-the-balls', emoji: '🫘', name: 'Bars between the balls', group: 'Big numbers',
  signal: 'Spread equal things over different boxes', lc: [1735, 'Count Ways to Make Array With Product', 'count-ways-to-make-array-with-product', 'Hard'],
  idea: ['How many arrays with n numbers have the product k? The prime factors of k must go somewhere. For k = 12 = 2 · 2 · 3, you spread two 2s and one 3 over the n places. Different primes **don’t influence each other**, so count each one on its own, and multiply.',
    'So how many ways are there to spread e equal balls over n boxes, where boxes may stay empty? Lay the balls in a row, and put **bars** between them: `●●||` means both in the first box, and `●|●|` means one each in the first two. Each picture is one way!',
    'You need n − 1 bars for n boxes. So there are e + n − 1 places in total, and you choose e of them for the balls: **C(e + n − 1, e)**. This little picture helps whenever equal things go into different boxes: coins to children, or steps into days.'],
  track: 'How often each prime is in k.', step: 'e balls, n − 1 bars: C(e + n − 1, e) pictures.', why: 'Each picture of balls and bars is exactly one way to spread them.', cost: 'O(√k) for each question.',
  problem: 'For each question [n, k]: how many arrays with n positive whole numbers have the product k? Here: n = 3 and k = 12.',
  trap: 'If p · p is larger than what’s left of k, the rest is **itself a prime**. Don’t forget it.',
  code: `def waysToFillArray(queries):
    answer = []
    for n, k in queries:
        ways, prime = 1, 2
        while k > 1:
            if prime * prime > k:  # the rest is prime¤prime
                prime = k¤prime
            copies = 0¤prime
            while k % prime == 0:¤prime
                k //= prime¤prime
                copies += 1¤prime
            ways *= comb(copies + n - 1, copies)  # balls, bars¤bars
            prime += 1
        answer.append(ways % (10**9 + 7))¤done
    return answer¤done`, jump: 'Next step ⏭',
  run(add) {
    const A = ['●●||', '●|●|', '●||●', '|●●|', '|●|●', '||●●'], B = ['●||', '|●|', '||●'];
    const view = (S, w, o = {}) => `<div class="pics">${range(0, 5).map(i => S && S[i] ? `<div>${[...S[i]].map(c => `<i class="${c === '|' ? 'bar' : 'ball'}"></i>`).join('')}<small>${S[i].split('|').map(x => w ** x.length).join(' · ')}</small></div>` : '<div class="no"></div>').join('')}</div>` + facts({ Ways: 1, ...o });
    add('prime', '12 = 2 · 2 · 3. We need to spread **two 2s** and **one 3** over three places.', view(), '');
    add('prime', 'First the 2s: two balls, and two bars for the three boxes. Here are all the pictures, and what they mean.', view(A, 2), '', { g: 1 });
    add('bars', 'That’s four places, and two of them are balls: C(4, 2) = **6**.', view(A, 2, { Ways: 6 }), '', { g: 1 });
    add('bars', 'Then the 3: one ball and two bars. C(3, 1) = **3**. Both are independent, so 6 · 3 = **18**.', view(B, 3, { Ways: 18 }), '', { g: 1 });
    add('done', 'For example, 2 · 2 · 1 and 1 · 1 · 3 together give the array [2, 2, 3]. There are **18** arrays. 🎉', view(B, 3, { Ways: 18 }), '', { win: 1 });
    return [18];
  }, expect: [18],
  quiz: [['In how many ways can you give 5 equal cookies to 3 children?', ['C(7, 5) = 21', 'C(5, 3) = 10', '3⁵ = 243'], 0, '5 balls and 2 bars, so 7 places.'],
    ['Each child must get **at least one** cookie. What do you do?', ['Add another bar', 'Give everybody one first, and spread the rest', 'Take fewer children'], 1, 'Then 2 cookies are left for 3 children: C(4, 2) = 6.']],
  practice: [[2338, 'Count the Number of Ideal Arrays', 'count-the-number-of-ideal-arrays', 'Hard'], [62, 'Unique Paths', 'unique-paths', 'Medium'], [1621, 'Number of Sets of K Non-Overlapping Line Segments', 'number-of-sets-of-k-non-overlapping-line-segments', 'Medium'], [3405, 'Count the Number of Arrays with K Matching Adjacent Elements', 'count-the-number-of-arrays-with-k-matching-adjacent-elements', 'Hard']],
},
{
  id: 'only-five-candidates', emoji: '🔎', name: 'Only five candidates', group: 'Big numbers',
  signal: 'Find the closest number with a special form', lc: [564, 'Find the Closest Palindrome', 'find-the-closest-palindrome', 'Hard'],
  idea: ['Which palindrome is closest to 1283? You could go up and down in steps of one until you find one. But the number can have 18 digits, and then the next one may be a **billion** away.',
    'A palindrome is completely determined by its **first half**. To be close to 1283, it should begin like it: with 12. Mirrored, that’s 1221. But maybe the neighbors are closer: with 11, it’s 1111, and with 13, it’s 1331. Any other half would be even farther away.',
    'There are also two special cases, when the **length** changes: 999 and 10001. So there are only five candidates! Calculate all of them, and take the closest one. If the answer has a special form, don’t search through all the numbers. Think about which **few** could be the best at all.'],
  track: 'Five candidates, without n itself.', step: 'Half − 1, half, half + 1, each mirrored. Plus 99…9 and 10…01.', why: 'A palindrome with another half is farther away than one of these.', cost: 'O(number of digits).',
  problem: 'Find the closest palindrome to n that isn’t n itself. If two are equally close, take the smaller one. Here: 1283.',
  trap: 'n itself **doesn’t count**. For 121, the answer is 111, and not 121.',
  code: `def nearestPalindromic(n):
    size, value = len(n), int(n)¤init
    half = int(n[:(size + 1) // 2])¤init
    options = {10 ** (size - 1) - 1, 10 ** size + 1}¤edge
    for front in half - 1, half, half + 1:¤half
        text = str(front)¤half
        mirror = text[::-1][size % 2:]¤half
        options.add(int(text + mirror))¤half
    options.discard(value)¤done
    return str(min(options, key=lambda option:¤done
                   (abs(option - value), option)))¤done`, jump: 'Next candidate ⏭',
  run(add) {
    const N = 1283, O = []; const view = (hot = -1, best) => row([1, 2, 8, 3], { label: 'The number', max: 44, cls: i => i < 2 ? 'a' : 'dim' }) + `<div class="grid bt" style="grid-template-columns:minmax(0,104px) minmax(0,104px)"><div class="cell hd">candidate</div><div class="cell hd">distance</div>${range(0, 4).map(i => { const c = i === best ? 'hit' : i === hot ? 'now' : ''; return O[i] === undefined ? '<div class="cell ghost"></div><div class="cell ghost"></div>' : `<div class="cell ${c}">${O[i]}</div><div class="cell ${c}">${Math.abs(O[i] - N).toLocaleString('en-US')}</div>`; }).join('')}</div>`;
    add('init', 'The first half of 1283 is **12**. The second half has to be its mirror image.', view(), '');
    O.push(999, 10001); add('edge', 'First the two with a **different length**: the largest one with three digits, 999, and the smallest one with five, 10001.', view(1), '', { g: 1 });
    for (const h of [11, 12, 13]) { const p = +(String(h) + [...String(h)].reverse().join('')); O.push(p); add('half', `The half **${h}**, mirrored: **${p}**. The distance is ${Math.abs(p - N)}.`, view(O.length - 1), '', { g: 1 }); }
    add('done', '**1331** is the closest one, only 48 away. 🎉', view(-1, 4) + facts({ Closest: 1331 }), '', { win: 1 });
    return '1331';
  }, expect: '1331',
  quiz: [['What’s the closest palindrome to 1000?', ['1001', '999', '1111'], 1, 'Both 999 and 1001 are 1 away, and then the smaller one counts.'],
    ['How many palindromes with **six** digits are there?', ['900', '90,000', '729'], 0, 'The first half decides, and it goes from 100 to 999.']],
  practice: [[2217, 'Find Palindrome With Fixed Length', 'find-palindrome-with-fixed-length', 'Medium'], [906, 'Super Palindromes', 'super-palindromes', 'Hard'], [866, 'Prime Palindrome', 'prime-palindrome', 'Medium'], [2967, 'Minimum Cost to Make Array Equalindromic', 'minimum-cost-to-make-array-equalindromic', 'Medium']],
},
// ------------------------------------------------------------------ think first
{
  id: 'give-everybody-a-new-number', emoji: '🪑', name: 'Give everybody a new number', group: 'Think first, then code',
  signal: 'People leave a circle, one after the other', lc: [1823, 'Find the Winner of the Circular Game', 'find-the-winner-of-the-circular-game', 'Medium'],
  idea: ['n friends sit in a circle, and every k-th one leaves. Who’s left at the end? You could play it through with a list, but for large n that takes n² steps. And nobody asks who leaves **when**.',
    'After the first one has left, n − 1 friends still sit in a circle. That’s the **same game, only smaller**! It just doesn’t begin at the same place: the counting goes on k places further. So give everybody a new number, beginning with 0 at the new start.',
    'If you know who wins with n − 1 friends, you only have to **translate back**: the old number is the new one plus k, mod n. And with one friend, it’s clear who wins: number 0. So begin at the end, and calculate your way up, in a single line of code.'],
  track: 'The winner’s number, for a circle with 1, 2, 3, … friends.', step: 'place = (place + k) % size.', why: 'After one round, it’s the same game, moved by k places.', cost: 'O(n), and O(1) memory.',
  problem: 'n friends, numbered from 1 to n, sit in a circle. Count k friends, and the last one counted leaves. Begin again with the next one. Who wins? Here: n = 5 and k = 2.',
  trap: 'Calculate from **0**, because of the mod. Only at the very end, add 1.',
  code: `def findTheWinner(n, k):
    place = 0  # with one friend, 0 wins¤init
    for size in range(2, n + 1):
        place = (place + k) % size¤grow
    return place + 1¤done`, jump: 'One friend more ⏭',
  run(add) {
    const n = 5, k = 2, P = [0]; const view = (s, end) => lab('Who wins with 1, 2, 3, … friends?') + `<div class="grid bt" style="grid-template-columns:minmax(0,40px) repeat(5,minmax(0,44px))">${range(1, 5).map(m => `<div class="cell hd">${m}</div>${range(0, 4).map(c => c >= m ? '<div class="cell none"></div>' : `<div class="cell ${m > s ? 'ghost' : P[m - 1] === c ? m === s ? end ? 'hit' : 'now' : 'a' : m === s && c === k - 1 && m > 1 && !end ? 'bad' : ''}">${m > s ? '' : c}</div>`).join('')}`).join('')}</div>` + facts({ Winner: P[s - 1] });
    add('init', 'We begin with a **single** friend. They have the number 0, and win at once.', view(1), ''); let p = 0;
    for (let s = 2; s <= n; s++) { const o = p; p = (p + k) % s; P.push(p); add('grow', `With **${s}** friends, the red one leaves, and then it’s the game with ${s - 1}, moved by 2. So the winner was ${o}, and is now (${o} + 2) mod ${s} = **${p}**.`, view(s), '', { g: 1 }); }
    add('done', `The winner has the number ${p}, counted from 0. So it’s friend **${p + 1}**. 🎉`, view(n, 1) + facts({ Friend: p + 1 }), '', { win: 1 });
    return p + 1;
  }, expect: 3,
  quiz: [['With 9 friends, number 4 wins (from 0), and k = 3. Who wins with 10 friends?', ['Number 1', 'Number 7', 'Number 4'], 1, '(4 + 3) mod 10 = 7.'],
    ['What’s the basic idea of this trick?', ['After one round, the same smaller problem is left', 'The winner is always in the middle', 'You simulate it from behind'], 0, 'You only have to know how the numbers of the small problem translate into the large one.']],
  practice: [[390, 'Elimination Game', 'elimination-game', 'Medium'], [1227, 'Airplane Seat Assignment Probability', 'airplane-seat-assignment-probability', 'Medium'], [779, 'K-th Symbol in Grammar', 'k-th-symbol-in-grammar', 'Medium'], [2038, 'Remove Colored Pieces if Both Neighbors are the Same Color', 'remove-colored-pieces-if-both-neighbors-are-the-same-color', 'Medium']],
},
{
  id: 'throw-it-away-and-roll-again', emoji: '🎲', name: 'Throw it away, and roll again', group: 'Think first, then code',
  signal: 'Make one fair die out of another one', lc: [470, 'Implement Rand10() Using Rand7()', 'implement-rand10-using-rand7', 'Medium'],
  idea: ['You have a die with 7 sides, and you need a fair one with 10. Two rolls added together give 2 to 14, but that isn’t fair: a 2 comes up rarely, and an 8 often. And `rand7() % 10` never gets above 7.',
    'Use the two rolls like a **two-digit number** in base 7: the first one chooses the row, and the second one the column. Then there are 49 fields, and all of them are **equally likely**. That’s already a fair die with 49 sides.',
    '49 isn’t divisible by 10. So simply use only 40 of the fields, and each number from 1 to 10 gets exactly four. If you land in one of the other nine: **throw it away, and roll again**. That feels like cheating, but it’s perfectly fair, because the 40 good fields stay equally likely.'],
  track: 'One of 49 equally likely fields.', step: 'field = 7 · (first − 1) + (second − 1). If it’s 40 or more, roll again.', why: 'Among the fields that you keep, all are still equally likely.', cost: 'On average, 49/40 rounds, so about 2.45 rolls.',
  problem: '`rand7()` gives a random number from 1 to 7. Build `rand10()` from it, with a fair result from 1 to 10. Here, the rolls are 6, 7, 3 and 5.',
  trap: 'You have to roll **both** dice again, and not only the second one.',
  code: `def rand10():
    while True:
        row, col = rand7() - 1, rand7() - 1¤roll
        field = 7 * row + col  # 0 to 48¤roll
        if field < 40:¤keep
            return field % 10 + 1¤keep`, jump: 'Next roll ⏭',
  run(add) {
    const R = [6, 7, 3, 5], G = range(0, 6).map(r => range(0, 6).map(c => 7 * r + c < 40 ? (7 * r + c) % 10 + 1 : '✗'));
    const view = (r, c, res) => lab('First roll: the row. Second roll: the column.') + grid(G, (i, j) => i === r && j === c ? res === undefined ? 'now' : res ? 'hit' : 'bad' : G[i][j] === '✗' ? 'dim' : '', 34);
    add('roll', '49 fields, and each one is equally likely. Each number from 1 to 10 is there **four times**.', view(-1, -1), '');
    add('roll', `We roll a **6** and a **7**: the sixth row, and the last column.`, view(5, 6), '', { g: 1 });
    add('keep', 'That’s one of the nine fields that we don’t use. **Throw it away, and roll again.**', view(5, 6, 0), '');
    add('roll', 'We roll a **3** and a **5**: the third row, and the fifth column.', view(2, 4), '', { g: 1 });
    const f = 7 * (R[2] - 1) + R[3] - 1, out = f % 10 + 1; add('keep', `That’s field ${f}, and there’s a **${out}**. So the result is ${out}. 🎉`, view(2, 4, 1) + facts({ Result: out }), '', { win: 1 });
    return out;
  }, expect: 9,
  quiz: [['You have a **coin**, and need a fair die with 6 sides. How many times do you toss it per round?', ['3 times', '2 times', '6 times'], 0, '2³ = 8 fields. Use 6 of them, and with the other two, toss again.'],
    ['You want a random point **in a circle**. What’s the simplest way?', ['A random angle and a random radius', 'A random point in the square, and if it’s outside, again', 'A random point on the edge'], 1, 'With a random radius, too many points would land near the center.']],
  practice: [[478, 'Generate Random Point in a Circle', 'generate-random-point-in-a-circle', 'Medium'], [497, 'Random Point in Non-overlapping Rectangles', 'random-point-in-non-overlapping-rectangles', 'Medium'], [519, 'Random Flip Matrix', 'random-flip-matrix', 'Medium'], [710, 'Random Pick with Blacklist', 'random-pick-with-blacklist', 'Hard']],
},
{
  id: 'how-many-stories-can-they-tell', emoji: '🐷', name: 'How many stories can they tell?', group: 'Think first, then code',
  signal: 'How many tests do you need at least?', lc: [458, 'Poor Pigs', 'poor-pigs', 'Hard'],
  idea: ['One of the buckets is poisoned, and pigs can taste them. How few pigs are enough to find it? It’s tempting to invent a clever plan right away. But first ask: how much can one pig **tell** us at all?',
    'With two rounds, a pig has three possible stories: it dies in the first round, it dies in the second one, or it **survives**. Two pigs together have 3 · 3 = 9 stories, and three have 27. Each bucket needs its own story. So 9 buckets need at least two pigs.',
    'And is that enough? Yes: arrange the buckets in a square. One pig drinks **row by row**, and the other one **column by column**. When they die tells you the row and the column. For problems like this, count the **possible results** first. That gives you a limit that no trick can beat, and often the plan as well.'],
  track: 'How many different results are possible.', step: '(rounds + 1) to the power of pigs must be at least the number of buckets.', why: 'Each bucket needs its own result, otherwise you couldn’t tell two apart.', cost: 'O(log buckets).',
  problem: 'A pig dies `minutesToDie` minutes after it drinks poison, and you have `minutesToTest` minutes. How many pigs do you need to find the one poisoned bucket? Here: 9 buckets, 15 minutes to die, and 30 to test.',
  trap: 'Don’t forget the **survivors**. With r rounds, there are r + 1 stories, and not r.',
  code: `def poorPigs(buckets, minutesToDie, minutesToTest):
    rounds = minutesToTest // minutesToDie¤init
    stories = rounds + 1  # or it survives¤init
    pigs = 0¤init
    while stories ** pigs < buckets:¤count
        pigs += 1¤count
    return pigs¤done`, jump: 'Next step ⏭',
  run(add) {
    const G = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
    const view = (cls, o) => lab('The nine buckets') + grid(G, cls, 56) + facts(o === 1 ? { 'Stories in all': 9, Pigs: 2 } : { 'Stories in all': 1, Pigs: 0, ...o });
    add('init', 'In 30 minutes, there are two rounds. So each pig has **three** stories: dead after round 1, dead after round 2, or alive.', view(() => ''), '');
    add('count', '**One pig** has three stories, but there are nine buckets. That’s not enough: it can only find the row.', view(r => ['a', 'nb', ''][r], { Pigs: 1, 'Stories in all': 3 }), '', { g: 1 });
    add('count', '**Two pigs** have 3 · 3 = **9** stories. That’s exactly one for each bucket!', view(() => 'hit', { Pigs: 2, 'Stories in all': 9 }), '', { g: 1 });
    add('count', 'Here’s the plan. **Round 1**: pig A drinks from the first row, and pig B from the first column. Both survive.', view((r, c) => !r && !c ? 'now' : !r ? 'a' : !c ? 'nb' : '', { Pigs: 2, 'Stories in all': 9 }), '', { g: 1 });
    add('count', '**Round 2**: A drinks from the second row, and B from the second column. Now A dies, and B survives.', view((r, c) => r < 1 || c < 1 ? 'dim' : r === 1 && c === 1 ? 'now' : r === 1 ? 'a' : c === 1 ? 'nb' : '', { Pigs: 2, 'Stories in all': 9 }), '', { g: 1 });
    add('done', 'So the poison is in the second row, and in the **third** column: bucket 6. **2** pigs are enough. 🎉', view((r, c) => r === 1 && c === 2 ? 'bad' : 'dim', 1), '', { win: 1 });
    return 2;
  }, expect: 2,
  quiz: [['There are 4 rounds, and 100 buckets. How many pigs do you need?', ['2', '3', '25'], 1, '5² = 25 is too few, and 5³ = 125 is enough.'],
    ['One of 27 coins is **heavier**. How often do you have to use the balance scale?', ['5 times', '13 times', '3 times'], 2, 'Each weighing has three results: left, right, or equal. And 3³ = 27.']],
  practice: [[292, 'Nim Game', 'nim-game', 'Easy'], [1025, 'Divisor Game', 'divisor-game', 'Easy'], [672, 'Bulb Switcher II', 'bulb-switcher-ii', 'Medium'], [1006, 'Clumsy Factorial', 'clumsy-factorial', 'Medium']],
},
{
  id: 'too-far-then-turn', emoji: '🐇', name: 'Go too far, then turn', group: 'Think first, then code',
  signal: 'Plus or minus in front of each step', lc: [754, 'Reach a Number', 'reach-a-number', 'Medium'],
  idea: ['You jump along a line: first 1, then 2, then 3, and so on, each time to the left or to the right. How many jumps do you need to land exactly on the target? Trying all the directions takes 2ⁿ ways.',
    'First always jump to the right, until you’re at the target or **beyond it**. If you’re d too far, turn one jump around: instead of +j, it’s now −j. That takes you back by **2 · j**. So with d = 2j, you’re there, with the same number of jumps.',
    'That means: d must be **even**. And then it always works, because d/2 is one of your jumps. If d is odd, keep jumping until it’s even. That’s at most two more jumps. When you see plus and minus signs, think about **parity**: turning a sign around never changes even and odd.'],
  track: 'The sum of all the jumps so far.', step: 'Turning +j into −j changes the sum by 2 · j.', why: 'If you’re d too far and d is even, just turn the jump d / 2 around.', cost: 'O(√target).',
  problem: 'You start at 0. In jump number i, you go exactly i steps to the left or to the right. How many jumps do you need at least to reach `target`? Here: 5.',
  trap: 'The target can be **negative**. It’s a mirror image, so take the absolute value.',
  code: `def reachNumber(target):
    target = abs(target)¤init
    place = jumps = 0¤init
    while place < target or (place - target) % 2:¤jump
        jumps += 1¤jump
        place += jumps¤jump
    return jumps¤done`, jump: 'Next jump ⏭',
  run(add) {
    const T = 5; let p = 0, k = 0;
    const view = (neg = 0) => row(range(1, 5).map(i => i <= k ? i === neg ? `−${i}` : `+${i}` : ''), { label: 'The jumps', max: 48, cls: i => i + 1 > k ? 'ghost' : i + 1 === neg ? 'bad' : i + 1 === k && !neg ? 'now' : '' }) + lab('The line from 0 to 15') + grid([range(0, 7), range(8, 15)].map(R => R.map(v => v === (neg ? p - 2 * neg : p) ? '🐇' : v === T ? '🎯' : v)), (r, c) => { const v = r * 8 + c; return v === (neg ? p - 2 * neg : p) ? 'now' : v === T ? 'hit' : v < p && !neg ? 'a' : 'dim'; }, 36) + facts({ Place: neg ? p - 2 * neg : p, 'Too far': p >= T && !neg ? p - T : '–' });
    add('init', 'The hare is at 0, and the target is **5**.', view(), '');
    while (p < T || (p - T) % 2) { k++; p += k; add('jump', p < T ? `Jump ${k}: we’re at **${p}**. That isn’t far enough.` : (p - T) % 2 ? `Jump ${k}: we’re at **${p}**, so ${p - T} too far. That’s **odd**, and turning around can’t fix it. Go on.` : `Jump ${k}: we’re at **${p}**, so ${p - T} too far. That’s **even**!`, view(), '', { g: 1 }); }
    add('done', `Half of ${p - T} is ${(p - T) / 2}. So turn jump ${(p - T) / 2} around: 1 + 2 + 3 + 4 − 5 = 5. That’s **${k}** jumps. 🎉`, view((p - T) / 2) + facts({ Jumps: k }), '', { win: 1, g: 1 });
    return k;
  }, expect: 5,
  quiz: [['After 7 jumps, you’re at 28, and the target is 20. Which jump do you turn around?', ['Jump 8', 'Jump 4', 'Jump 2'], 1, '8 too far, and half of it is 4.'],
    ['Can you put + and − in front of 1, 2, 3, 4 and 5 so that the result is **0**?', ['Yes', 'Only with brackets', 'No'], 2, 'The sum is 15, so it’s odd. Changing signs always keeps it odd.']],
  practice: [[2849, 'Determine if a Cell Is Reachable at a Given Time', 'determine-if-a-cell-is-reachable-at-a-given-time', 'Medium'], [1551, 'Minimum Operations to Make Array Equal', 'minimum-operations-to-make-array-equal', 'Medium'], [453, 'Minimum Moves to Equal Array Elements', 'minimum-moves-to-equal-array-elements', 'Medium'], [829, 'Consecutive Numbers Sum', 'consecutive-numbers-sum', 'Hard']],
},
];
const CLASSICS = [
  [[48, 'Rotate Image', 'rotate-image', 'Medium'], 'Flip along the diagonal, then turn each row around.'],
  [[54, 'Spiral Matrix', 'spiral-matrix', 'Medium'], 'Four walls. After each side, move one of them inward.'],
  [[73, 'Set Matrix Zeroes', 'set-matrix-zeroes', 'Medium'], 'Use the first row and the first column as your notepad.'],
  [[202, 'Happy Number', 'happy-number', 'Easy'], 'It ends in 1 or in a loop: slow and fast pointer.'],
  [[66, 'Plus One', 'plus-one', 'Easy'], 'From behind: a 9 becomes 0, and everything else ends it.'],
  [[50, 'Pow(x, n)', 'powx-n', 'Medium'], 'Square x and halve n. If n is odd, multiply once.'],
  [[43, 'Multiply Strings', 'multiply-strings', 'Medium'], 'Digit i times digit j lands in the places i + j and i + j + 1.'],
  [[2013, 'Detect Squares', 'detect-squares', 'Medium'], 'Choose the diagonal corner. The other two are then fixed.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
