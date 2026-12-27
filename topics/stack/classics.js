// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
20: { under: 'save-your-place', emoji: '🥐', test: 'isValid("([]{})")', cost: 'O(n) time and O(n) memory.',
  ask: 'The text has only the brackets ( ) [ ] { }. Is every open bracket closed by the right one, in the right order?',
  idea: ['The bracket that was opened **last** must be closed **first**. That’s exactly what a stack does: the last one in is the first one out.', 'Push every open bracket. When a closing one comes, the top of the stack must be its partner. At the end, nobody may be left over.'],
  trap: 'Don’t forget the last test. “((” never has a wrong partner, but it still isn’t valid.',
  code: `def isValid(s):
    partner = {')': '(', ']': '[', '}': '{'}¤init
    stack = []¤init
    for char in s:
        if char not in partner:¤push
            stack.append(char)¤push
        elif not stack or stack.pop() != partner[char]:¤pop!
            return False¤pop
    return not stack¤done`,
  run(s) { const T = [...'([]{})'], S = [], P = { ')': '(', ']': '[', '}': '{' }; const v = (i, is = {}) => [row(T, { is: { now: i, dim: j => j < i } }), chips('Stack, the top is on the right', S, { is })]; s('init', 'The stack is empty.', ...v(-1)); T.forEach((c, i) => { if (!P[c]) { S.push(c); s('push', `**${c}** opens. Push it.`, ...v(i, { now: S.length - 1 })); } else { S.pop(); s('pop', `**${c}** closes. The top was **${P[c]}**, and they fit. Both are gone.`, ...v(i)); } }); s('done', 'Nobody is left on the stack, so it’s valid. 🎉 With “([)]”, the “)” would meet a “[”, and the answer would be no.', ...v(9)); return true; } },
155: { under: 'leave-a-note', emoji: '📉', test: 'run("push 5", "push 2", "push 7", "getMin", "pop", "pop", "getMin")', cost: 'O(1) for each operation.',
  ask: 'Build a stack that can also tell you its smallest value at any time, in O(1).',
  idea: ['One variable for the minimum isn’t enough. When the smallest value is popped, you’d have to search for the next one.', 'So give every item a **note**: “the smallest value from here down”. When you push, you calculate it from the note below. And when you pop, the old minimum comes back **by itself**.'],
  code: `class MinStack:
    def __init__(self):
        self.stack = []  # (value, smallest so far)¤init
    def push(self, val):
        smallest = val¤push
        if self.stack:¤push
            smallest = min(val, self.getMin())¤push!
        self.stack.append((val, smallest))¤push
    def pop(self):
        self.stack.pop()¤pop
    def top(self):
        return self.stack[-1][0]
    def getMin(self):
        return self.stack[-1][1]¤min`,
  run(s) { const S = [], O = []; const v = is => [chips('Stack: value, and smallest so far', S, { is }), chips('Answers', O, { none: 'None yet' })]; s('init', 'Each item will have two parts: its value, and a note.', ...v()); for (const c of [5, 2, 7, 'm', 'p', 'p', 'm']) { if (c === 'm') { O.push(S.at(-1)[1]); s('min', `**getMin**: the note on the top says **${O.at(-1)}**.${O.length > 1 ? ' The old minimum is back, without any search! 🎉' : ''}`, ...v({ hit: S.length - 1 })); } else if (c === 'p') { const x = S.pop(); s('pop', `**pop**: the ${x[0]} goes, together with its note.`, ...v({ now: S.length - 1 })); } else { const m = S.length ? Math.min(c, S.at(-1)[1]) : c; S.push([c, m]); s('push', `**push ${c}**: the smallest value from here down is **${m}**.`, ...v({ now: S.length - 1 })); } } return O; } },
150: { under: 'wait-with-the-plus', emoji: '🧮', test: 'evalRPN(["4", "3", "+", "2", "*", "9", "-"])', cost: 'O(n) time and O(n) memory.',
  ask: 'In this notation, the operator comes **after** its two numbers: `4 3 +` means 4 + 3. Calculate the result.',
  idea: ['When an operator comes, it needs the **last two** numbers. And its result is again a number that someone else may need. So the numbers wait on a stack.', 'Push the numbers. An operator pops two of them, calculates, and pushes the result. No brackets, and no rules about what goes first.'],
  trap: 'The first number that you pop is the **right** one. For − and /, that matters. And / is rounded toward 0.',
  code: `def evalRPN(tokens):
    stack = []¤init
    for token in tokens:
        if token not in '+-*/':
            stack.append(int(token))¤push
        else:
            second, first = stack.pop(), stack.pop()¤op!
            stack.append(first + second if token == '+' else¤op
                         first - second if token == '-' else¤op
                         first * second if token == '*' else¤op
                         int(first / second))¤op
    return stack[0]¤done`,
  run(s) { const T = ['4', '3', '+', '2', '*', '9', '-'], S = [], F = { '+': (a, b) => a + b, '*': (a, b) => a * b, '-': (a, b) => a - b }, W = { '+': '+', '*': '·', '-': '−' }; const v = i => [row(T.map(t => W[t] || t), { is: { now: i, dim: j => j < i } }), chips('Stack, the top is on the right', S, { is: { now: S.length - 1 } })]; s('init', 'The stack is empty.', ...v(-1)); T.forEach((t, i) => { if (F[t]) { const b = S.pop(), a = S.pop(); S.push(F[t](a, b)); s('op', `**${W[t]}** takes the last two numbers: ${a} ${W[t]} ${b} = **${S.at(-1)}**.`, ...v(i)); } else { S.push(+t); s('push', `**${t}** is a number. It waits on the stack.`, ...v(i)); } }); s('done', `One number is left: **${S[0]}**. 🎉`, ...v(9)); return S[0]; } },
22: { under: 'store-positions', emoji: '🌿', test: 'generateParenthesis(3)', cost: 'About 4ⁿ / √n results, with n steps each.',
  ask: 'Write down all the valid ways to arrange n pairs of brackets.',
  idea: ['Build the text letter by letter. You could try both brackets at each place, and throw away the bad ones at the end. But it’s better **not to go wrong at all**.', 'Two rules are enough: an open bracket is allowed if you have one left. A closing one is allowed if there’s an **open one to close**. Every path that follows these rules ends in a valid text.'],
  code: `def generateParenthesis(n):
    result, text = [], []¤init
    def build(opened, closed):
        if len(text) == 2 * n:¤full
            result.append(''.join(text))¤full
            return¤full
        if opened < n:¤open
            text.append('(')¤open
            build(opened + 1, closed)¤open
            text.pop()¤back
        if closed < opened:¤close!
            text.append(')')¤close
            build(opened, closed + 1)¤close
            text.pop()¤back
    build(0, 0)
    return result¤done`,
  run(s) { const R = [], P = []; const v = is => [row([...P, ...Array(6 - P.length).fill('')], { is: is || { now: P.length - 1, ghost: i => i >= P.length } }), chips('Finished', R, { none: 'None yet' })]; s('init', 'Three pairs, so six places.', ...v()); let back = 0; const go = (o, c) => { if (P.length === 6) { R.push(P.join('')); s('full', `Full: **${P.join('')}** is valid. Write it down.`, ...v({ hit: () => 1 })); back = 1; return; } const say = (t, n) => { if (back) { s('back', `Go back, and take the other way at place ${P.length}: **${n}**.`, ...v()); back = 0; } else if (!R.length) s(t, n === '(' ? 'We still have open brackets, so take one.' : `${o} opened, ${c} closed: we may close one.`, ...v()); }; if (o < 3) { P.push('('); say('open', '('); go(o + 1, c); P.pop(); } if (c < o) { P.push(')'); say('close', ')'); go(o, c + 1); P.pop(); } }; go(0, 0); s('done', `There are **${R.length}** ways. 🎉`, ...v()); return R; } },
739: { under: 'jump-to-the-smaller', emoji: '🌡️', test: 'dailyTemperatures([73, 74, 71, 69, 72, 76])', cost: 'O(n), because each day goes in once and out once.',
  ask: 'For each day, how many days do you have to wait until it gets warmer? If it never does, the answer is 0.',
  idea: ['Don’t search forward from each day. Let the days **wait** instead, until a warmer one arrives and answers them.', 'The waiting days always get colder from bottom to top. Otherwise, someone would already have their answer. So a new day only has to look at the **top of the stack**: it answers the colder ones, and then waits itself.'],
  code: `def dailyTemperatures(temps):
    wait = [0] * len(temps)¤init
    stack = []  # days without an answer¤init
    for day, temp in enumerate(temps):
        while stack and temps[stack[-1]] < temp:¤pop!
            colder_day = stack.pop()¤pop
            wait[colder_day] = day - colder_day¤pop
        stack.append(day)¤push
    return wait¤done`,
  run(s) { const A = [73, 74, 71, 69, 72, 76], S = [], W = Array(6).fill(0); const v = (i, is = {}) => [row(A, { names: true, is: { ...is, now: i, a: S } }), row(W, { label: 'Days to wait', is: { hit: is.hit ?? -1 } }), chips('Waiting days', S.map(d => [d, A[d] + '°']))]; s('init', 'Nobody is waiting yet.', ...v(-1)); A.forEach((t, i) => { while (S.length && A[S.at(-1)] < t) { const o = S.pop(); W[o] = i - o; s('pop', `${t}° is warmer than day ${o} with ${A[o]}°. So day ${o} waited **${s1(i - o, 'day')}**.`, ...v(i, { hit: o })); } S.push(i); s('push', `Day ${i} with **${t}°** waits for something warmer.`, ...v(i)); }); s('done', 'Whoever is still waiting keeps the 0. 🎉', ...v(-1)); return W; } },
853: { under: 'swallow-the-smaller', emoji: '🚗', test: 'carFleet(12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3])', cost: 'O(n log n), for sorting.',
  ask: 'Cars drive to the same goal on a narrow road, each with its own position and speed. Nobody can overtake: a faster car catches up, and then drives behind. How many groups arrive?',
  idea: ['Calculate for each car **when it would arrive** if the road were empty: distance divided by speed. Now look at the cars from the front to the back.', 'If a car would arrive **earlier** than the group in front of it, it catches up and joins. If it would arrive later, it never reaches them, and starts a **new group**.'],
  code: `def carFleet(target, position, speed):
    cars = sorted(zip(position, speed), reverse=True)¤init
    fleets, slowest = 0, 0¤init
    for start, pace in cars:
        time = (target - start) / pace¤go
        if time > slowest:  # never catches up¤go!
            fleets += 1¤go
            slowest = time¤go
    return fleets¤done`,
  run(s) {
    const C = [[10, 2], [8, 4], [5, 1], [3, 3], [0, 1]], X = []; let f = 0, m = 0;
    const road = (at, label, is = {}) => row(range(0, 12).map(p => { const n = at.filter(x => x === p).length; return n > 1 ? `${n}🚗` : n ? '🚗' : p === 12 ? '🏁' : ''; }), { label, max: 26, names: true, is });
    const pos = t => { let front = 99; return C.map(([p, w]) => front = Math.min(front, 12, p + w * t)); }; const start = C.map(c => c[0]);
    const v = (i, t, note) => { const a = t === undefined ? null : pos(t); return [road(start, 'At the start', { now: i === undefined ? -1 : C[i][0], a: p => start.indexOf(p) > -1 && start.indexOf(p) < i }), a ? road(a, note, { now: a[i], a: p => a.indexOf(p) > -1 && a.indexOf(p) < i }) : '', chips('Hours to the goal, if the road were empty', X, { is: { now: X.length - 1 } }), facts({ Groups: f })]; };
    s('init', 'Five cars drive to 12. We begin with the one that’s closest to the goal.', ...v());
    const say = ['Nobody is in front of it, so it’s the **first group**.', 'That’s no later than the car in front. So it **catches up** before the goal, and joins the group.', 'The group in front needs only 1 hour. So this car never sees them again: a **new group**.', 'It would be faster than the group in front, but it can’t overtake. It **catches up** at 6, and joins them.', 'Everybody else is there before. It drives alone: a **new group**.'], when = [1, 1, 1, 1, 7];
    C.forEach(([p, w], i) => { const t = (12 - p) / w; X.push([`from ${p}`, t]); if (t > m) { f++; m = t; } s('go', `From ${p} with speed ${w}: (12 − ${p}) / ${w} = **${t}** ${t === 1 ? 'hour' : 'hours'}. ${say[i]}`, ...v(i, when[i], `After ${when[i]} ${when[i] === 1 ? 'hour' : 'hours'}`)); });
    s('done', `**${f}** groups arrive. 🎉`, ...v()); return f; } },
84: { under: 'count-the-kingdom', emoji: '📊', test: 'largestRectangleArea([2, 1, 5, 6, 2, 3])', cost: 'O(n), because each bar goes in once and out once.',
  ask: 'The bars stand side by side, each one with width 1. What’s the area of the largest rectangle that fits inside them?',
  idea: ['The best rectangle is as high as one of its bars. So for each bar, you need to know how far it can reach to the left and to the right, until a **lower one** stops it.', 'Let the bars wait on a stack that always gets higher. When a lower bar arrives, the higher ones are **finished**: the new one is their right border, and the one below them on the stack is their left border.'],
  trap: 'At the end, some bars are still waiting. An extra bar with height **0** finishes them all.',
  code: `def largestRectangleArea(heights):
    stack, best = [-1], 0¤init
    heights = heights + [0]¤init
    for i, height in enumerate(heights):
        while (stack[-1] >= 0 and¤pop
               heights[stack[-1]] >= height):¤pop!
            tall = heights[stack.pop()]¤pop
            width = i - stack[-1] - 1¤pop
            best = max(best, tall * width)¤pop
        stack.append(i)¤push
    return best¤done`,
  run(s) {
    const A = [2, 1, 5, 6, 2, 3, 0], S = [-1]; let best = 0; const v = (is, box) => [hills(A, { is, box, names: range(0, 6) }), chips('Waiting bars', S.slice(1).map(i => A[i])), facts({ Best: best })];
    s('init', 'We add a bar with height 0 at the end, so that everybody gets finished.', ...v({}));
    A.forEach((h, i) => { while (S.at(-1) >= 0 && A[S.at(-1)] >= h) { const k = S.pop(), w = i - S.at(-1) - 1, x = A[k] * w, L = S.at(-1) + 1; best = Math.max(best, x); s('pop', `The new bar, the ${h}, stops the **${A[k]}**. A rectangle with height ${A[k]} reaches over ${s1(w, 'bar')}: ${A[k]} · ${w} = **${x}**.`, ...v({ now: i, hit: k }, [L, i - 1, A[k]])); }
      S.push(i); if (i < 6) s('push', `**${h}** is higher than the one below it, so it waits.`, ...v({ now: i, a: j => S.includes(j) })); });
    s('done', `The largest rectangle has the area **${best}**: the 5 and the 6, both with height 5. 🎉`, ...v({}, [2, 3, 5])); return best; } },
}))(KIT);
