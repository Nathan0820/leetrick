// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
53: { under: 'as-long-as-it-helps', emoji: '🏄', test: 'maxSubArray([-2, 3, -1, 4, -6, 2])', cost: 'O(n) time and O(1) memory.',
  ask: 'Which part of the list, without gaps, has the largest sum?',
  idea: ['Walk through the list, and carry the sum of the current part with you. At each number, ask: does the old sum **help** me?', 'If it’s negative, it only pulls you down. So throw it away, and **begin again** with this number. This is called Kadane’s algorithm.'],
  code: `def maxSubArray(nums):
    best, total = -inf, 0¤init
    for num in nums:
        total = max(total, 0) + num¤go!
        best = max(best, total)¤go
    return best¤done`,
  run(s) { const A = [-2, 3, -1, 4, -6, 2]; let t = 0, b = -Infinity, l = 0, B; const v = i => [row(A, { is: { now: i, a: j => j >= l && j <= i } }), facts({ Sum: t, Best: b === -Infinity ? '–' : b })]; s('init', 'We carry a sum of 0.', ...v(-1)); A.forEach((x, i) => { const o = t; if (o < 0) l = i; if (o < 0 || !i) { t = x; } else t = o + x; const n = t > b; if (n) { b = t; B = [l, i]; } s('go', !i ? `Begin with **${num(x)}**.` : o < 0 ? `The old sum ${num(o)} would only hurt. **Begin again** with ${num(x)}.` : `${o} helps: ${o} + ${num(x)} = **${t}**.${n ? ' That’s a new best.' : ''}`, ...v(i)); }); s('done', `The largest sum is **${b}** = 3 − 1 + 4. 🎉`, row(A, { is: { hit: j => j >= B[0] && j <= B[1] } })); return b; } },
55: { under: 'close-the-first-gap', emoji: '🦘', test: 'canJump([2, 1, 1, 0, 4])', cost: 'O(n) time and O(1) memory.',
  ask: 'Each number says how far you may jump from there at most. Can you get from the first place to the last one?',
  idea: ['You don’t have to try out any jumps. Just remember **how far you can get**. From place i, you reach everything up to i + nums[i].', 'As long as the next place is within your reach, you can stand there, and maybe it carries you even farther. If you come to a place that’s **out of reach**, it’s over.'],
  code: `def canJump(nums):
    reach = 0¤init
    for i, jump in enumerate(nums):
        if i > reach:  # we never get here¤stop
            return False¤stop
        reach = max(reach, i + jump)¤go!
    return True`,
  run(s) { const A = [2, 1, 1, 0, 4]; let r = 0; const v = is => [row(A, { names: true, is: { ...is, a: j => j <= r } }), facts({ Reach: r })]; s('init', 'At first, we only reach place 0.', ...v({})); for (let i = 0; i < 5; i++) { if (i > r) { s('stop', `Place ${i} is **out of reach**. We can’t get to the end. 🎉`, ...v({ bad: i })); return false; } const o = r; r = Math.max(r, i + A[i]); s('go', `From place ${i}, we get to ${i} + ${A[i]} = ${i + A[i]}. ${r > o ? `So our reach is now **${r}**.` : `That’s not farther than ${r}.`}`, ...v({ now: i })); } } },
45: { under: 'close-the-first-gap', emoji: '🐸', test: 'jump([2, 3, 1, 1, 4, 1])', cost: 'O(n) time and O(1) memory.',
  ask: 'You can surely get to the end. What’s the smallest number of jumps?',
  idea: ['Think in **rounds**: which places can you reach with one jump? Which ones with two? Each round is a piece of the list.', 'While you walk through the current piece, find out how far you could get from it. When you’re at **its end**, you have to jump, and the next piece ends at that farthest place.'],
  code: `def jump(nums):
    jumps = end = far = 0¤init
    for i in range(len(nums) - 1):
        far = max(far, i + nums[i])¤look
        if i == end:  # this round is over¤jump!
            jumps += 1¤jump
            end = far¤jump
    return jumps¤done`,
  run(s) { const A = [2, 3, 1, 1, 4, 1]; let j = 0, e = 0, f = 0, b = 0; const v = i => [row(A, { names: true, is: { now: i, a: k => k >= b && k <= e, nb: k => k > e && k <= f } }), facts({ Jumps: j, 'We could get to': f })]; s('init', 'We stand at place 0. Blue is the current round, and pink is what the next jump could reach.', ...v(-1)); for (let i = 0; i < 5; i++) { f = Math.max(f, i + A[i]); s('look', `From place ${i}, we could get to ${i + A[i]}${i + A[i] > 5 ? ', and the street ends at 5 already' : ''}.`, ...v(i)); if (i === e) { j++; b = e + 1; e = f; s('jump', `The round is over, so we have to **jump**. That’s number ${j}. ${e < 5 ? `Now we’re somewhere in ${b} to ${e}.` : 'And this one brings us to the end.'}`, ...v(-1)); } } s('done', `**${j}** jumps are enough. 🎉`, ...v(5)); return j; } },
134: { under: 'what-must-pass-through', emoji: '⛽', test: 'canCompleteCircuit([1, 5, 2, 3, 4], [4, 1, 3, 4, 2])', cost: 'O(n) time and O(1) memory.',
  ask: 'The gas stations stand in a circle. At station i, you get `gas[i]`, and the way to the next one costs `cost[i]`. Where do you have to start to get around once? Return −1 if it’s impossible.',
  idea: ['Only the difference counts: gas − cost. If all the differences together are at least 0, there **is a solution**.', 'Drive off. If the tank goes below 0 at station i, then no station **between your start and i** works either, because you even arrived there with something in the tank. So start again right behind i.'],
  code: `def canCompleteCircuit(gas, cost):
    if sum(gas) < sum(cost):¤init
        return -1¤init
    start = tank = 0¤init
    for i in range(len(gas)):
        tank += gas[i] - cost[i]¤go
        if tank < 0:  # start again behind it¤fail!
            start = i + 1¤fail
            tank = 0¤fail
    return start¤done`,
  run(s) {
    const G = [1, 5, 2, 3, 4], C = [4, 1, 3, 4, 2]; let st = 0, t = 0; const v = (i, b) => [grid([G, C], { left: ['Gas', 'Road'], top: range(0, 4), is: { [b ? 'bad' : 'now']: (_, j) => j === i, hit: (_, j) => j >= st && j < i, dim: (_, j) => j < st } }), facts({ Start: st, Tank: t })];
    s('init', `At station 0, you get 1 gas, and the road to the next one costs 4. All together, there’s 15 gas, and the roads cost 14. That’s enough, so there’s a solution.`, ...v(-1));
    G.forEach((g, i) => { const o = t; t += g - C[i]; const sum = `Station ${i}: ${o} + ${g} gas − ${C[i]} for the road = **${num(t)}**.`; if (t < 0) { s('go', `${sum} We’re stuck!`, ...v(i, 1)); st = i + 1; t = 0; s('fail', `So we start again behind it, at station **${st}**, with an empty tank.`, ...v(-1)); } else s('go', `${sum}${i === 4 ? '' : ' Drive on.'}`, ...v(i)); });
    s('done', `Start at station **${st}**. The rest of the circle works, because the total is enough. 🎉`, ...v(5)); return st; } },
846: { under: 'extend-before-you-start', emoji: '🃏', test: 'isNStraightHand([1, 2, 3, 6, 2, 3, 4, 7, 8], 3)', cost: 'O(n log n), because of the sorting.',
  ask: 'Can you divide the cards into groups of k cards that each stand in a row, like 3, 4, 5?',
  idea: ['Look at the **smallest card**. Nobody is smaller, so it can only be the beginning of a group. There’s no choice at all.', 'So take the next k − 1 cards away for it. If one of them is missing, it’s impossible. Then look at the smallest card that’s left, and so on.'],
  code: `def isNStraightHand(hand, k):
    count = Counter(hand)¤init
    for first in sorted(count):
        groups = count[first]  # so many groups start here¤go!
        if groups:
            for card in range(first, first + k):¤go
                if count[card] < groups:¤go
                    return False¤go
                count[card] -= groups¤go
    return True¤done`,
  run(s) { const K = [1, 2, 3, 4, 6, 7, 8], N = [1, 2, 2, 1, 1, 1, 1], R = []; const v = is => [row(N, { label: 'How often is each card there?', names: K, is: { ...is, dim: i => !N[i] } }), chips('Groups', R, { none: 'None yet' })]; s('init', 'Count the cards. We need groups of **3**.', ...v({})); for (const i of [0, 1, 4]) { const G = [i, i + 1, i + 2]; s('go', `The smallest card is the **${K[i]}**. It must begin a group: ${G.map(j => K[j]).join(', ')}.`, ...v({ now: i, a: G })); G.forEach(j => N[j]--); R.push(G.map(j => K[j]).join(' ')); s('go', 'All three are there. Take them away.', ...v({})); } s('done', 'No card is left over. **Yes!** 🎉', ...v({})); return true; } },
1899: { under: 'only-the-largest-matters', emoji: '🎯', test: 'mergeTriplets([[2, 5, 3], [5, 7, 5], [1, 2, 5], [5, 2, 3]], [5, 5, 5])', cost: 'O(n) time and O(1) memory.',
  ask: 'You may merge two triplets: at each place, the larger number wins. Can you reach the target exactly?',
  idea: ['Numbers only ever get larger by merging. So a triplet with a number **above the target** is poison: never touch it.', 'All the others can’t hurt, so just merge them all. Then you only have to ask for each place: did **someone** bring exactly the right number?'],
  code: `def mergeTriplets(triplets, target):
    found = set()¤init
    for triplet in triplets:
        if any(value > goal¤bad!
               for value, goal in zip(triplet, target)):¤bad
            continue  # poison¤bad
        for i in range(3):¤go
            if triplet[i] == target[i]:¤go
                found.add(i)¤go
    return len(found) == 3¤done`,
  run(s) { const T = [[2, 5, 3], [5, 7, 5], [1, 2, 5], [5, 2, 3]], F = [], bad = i => T[i].some(x => x > 5); const v = (r, h) => [grid(T, { top: [0, 1, 2], is: { bad: (i, j) => i === r && bad(i), hit: (i, j) => i === r && T[i][j] === 5, now: (i, j) => i === r, dim: (i, j) => i < r } }), row([5, 5, 5], { label: 'The target: which places are reached?', names: true, is: { hit: F, ghost: () => 1 } })]; s('init', 'The target is 5, 5, 5. A number above 5 is poison.', ...v(-1)); T.forEach((t, i) => { const h = t.findIndex(x => x === 5); if (bad(i)) return s('bad', `**${t.join(', ')}** has a 7. That’s more than 5, and you’d never get rid of it. **Leave it out.**`, ...v(i)); if (h >= 0) F.push(h); s('go', h >= 0 ? `**${t.join(', ')}** brings the 5 for place **${h}**.` : `**${t.join(', ')}** brings nothing, but it doesn’t hurt.`, ...v(i)); }); s('done', 'All three places are reached. **Yes!** 🎉', ...v(9)); return true; } },
763: { under: 'swap-with-the-last-one', emoji: '🏷️', test: 'partitionLabels("abacdcee")', cost: 'O(n) time, and memory for 26 letters.',
  ask: 'Cut the text into as many pieces as possible, so that each letter appears in only one piece. Return the lengths.',
  idea: ['If there’s an “a” in your piece, then **all** the a’s must be in it. So write down for each letter where it appears for the last time.', 'Then walk through the text, and keep pushing the end of the piece back: to the farthest last place of all the letters so far. When you **arrive at this end**, you may cut.'],
  code: `def partitionLabels(s):
    last_index = {letter: i for i, letter in enumerate(s)}¤init
    sizes, start, end = [], 0, 0¤init
    for i, letter in enumerate(s):
        end = max(end, last_index[letter])¤go!
        if i == end:¤cut
            sizes.append(i - start + 1)¤cut
            start = i + 1¤cut
    return sizes¤done`,
  run(s) { const T = [...'abacdcee'], L = {}, R = []; T.forEach((c, i) => L[c] = i); let st = 0, e = 0; const v = i => [row(T, { names: true, ptr: { end: i < 0 ? -1 : e }, is: { now: i, hit: j => j < st, a: j => j >= st && j <= e && i >= 0 } }), chips('Last places', Object.entries(L), { is: { now: Object.keys(L).indexOf(T[i]) } }), chips('Lengths', R, { none: 'None yet' })]; s('init', 'First write down where each letter appears for the last time.', ...v(-1)); T.forEach((c, i) => { const o = e; e = Math.max(e, L[c]); s('go', `**${c}** goes up to place ${L[c]}. ${e > o || !i ? `So the piece must go up to at least **${e}**.` : i === e ? 'We’ve arrived at the end.' : 'That’s still inside.'}`, ...v(i)); if (i === e) { R.push(i - st + 1); st = i + 1; s('cut', `**Cut!** The piece has ${s1(R.at(-1), 'letter')}.`, ...v(-1)); } }); s('done', `The lengths are **${list(R)}**. 🎉`, ...v(-1)); return R; } },
678: { under: 'once-from-each-side', emoji: '🌟', test: 'checkValidString("(*)*(*")', cost: 'O(n) time and O(1) memory.',
  ask: 'The text has ( ) and stars. Each star can be an open bracket, a closing one, or nothing. Can the text be valid?',
  idea: ['Without stars, you’d count how many brackets are open. With stars, you don’t know that exactly, but you know a **range**: the fewest and the most that could be open.', 'An open bracket raises both, and a closing one lowers both. A star makes the range wider on both sides. If the most goes **below 0**, it’s over. At the end, 0 must be possible.'],
  code: `def checkValidString(s):
    min_open = max_open = 0¤init
    for char in s:
        min_open += 1 if char == '(' else -1¤go!
        max_open += -1 if char == ')' else 1¤go
        if max_open < 0:  # too many closing ones¤go
            return False¤go
        min_open = max(min_open, 0)  # never below 0¤go
    return min_open == 0¤done`,
  run(s) { const T = [...'(*)*(*']; let l = 0, h = 0; const v = i => [row(T, { is: { now: i, dim: j => j < i } }), row(range(0, 6), { label: 'So many could be open', is: { hit: k => k >= l && k <= h, dim: () => 1 } })]; s('init', 'At first, exactly 0 are open.', ...v(-1)); T.forEach((c, i) => { l += c === '(' ? 1 : -1; h += c === ')' ? -1 : 1; const z = l < 0; l = Math.max(0, l); s('go', `**${c === '*' ? 'Star' : c}**: ${c === '(' ? 'one more is open' : c === ')' ? 'one fewer is open' : 'the range gets wider on both sides'}. Now it’s ${l === h ? `exactly ${l}` : `**${l} to ${h}**`}.${z ? ' It can’t be below 0.' : ''}`, ...v(i)); }); s('done', '0 is possible, so the text **can be valid**. 🎉', ...v(9)); return true; } },
}))(KIT);
