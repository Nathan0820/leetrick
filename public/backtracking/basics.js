// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ net, chips }) => ({
  title: 'What is backtracking?', test: 'pick(3, 2)', fig: 'Find all the ways to pick 2 of the numbers 1, 2 and 3.', ask: 'Backtracking is like a **maze**: go on until you’re done or stuck, take one step back, and try the next way.',
  what: ['You build the answer one choice at a time. For each choice you do three things: **choose, go on, undo**. Because you undo it, one single list is enough for all the ways.', 'All the choices together look like a tree. Backtracking walks through it. It gets fast when you see **early** that a branch can’t work, and turn around right there.'],
  ops: [['Choose', 'path.append(x)', 'O(1)'], ['Undo', 'path.pop()', 'O(1)'], ['Save a finished answer', 'out.append(path[:])', 'O(k)'], ['Take it or leave it, n times', '2 choices each', 'O(2ⁿ)'], ['All the orders of n things', 'n · (n − 1) · …', 'O(n!)']],
  use: ['They want **all** the solutions, not only how many', 'n is tiny, like n ≤ 20', 'You put something together, step by step', 'It’s a puzzle, like Sudoku or the queens'],
  trap: 'Save a **copy**: `path[:]`. If you save path itself, all your answers are the same list, and it’s empty in the end.',
  code: `def pick(n, k):
    out, path = [], []¤init
    def choose(start):
        if len(path) == k:¤save
            out.append(path[:])¤save
            return
        for num in range(start, n + 1):
            path.append(num)¤choose
            choose(num + 1)
            path.pop()¤undo!
    choose(1)
    return out¤done`,
  run(s) { const at = { 1: [18, 62], 2: [56, 62], 3: [92, 62], '1 2': [4, 124], '1 3': [32, 124], '2 3': [56, 124], '·': [50, 0] }, E = [['·', '1'], ['·', '2'], ['·', '3'], ['1', '1 2'], ['1', '1 3'], ['2', '2 3']], P = [], O = [], key = p => p.join(' ') || '·';
    const seen = new Set(), v = () => { const now = key(P); seen.add(now); const on = new Set(P.map((_, i) => key(P.slice(0, i + 1)))); return [net(at, E, { label: 'All the choices', is: { now, hit: Object.keys(at).filter(k => k.length === 3 && O.some(o => o.join(' ') === k)), a: Object.keys(at).filter(k => on.has(k)), ghost: Object.keys(at).filter(k => !seen.has(k)) }, line: e => on.has(e[1]) ? 'hot' : seen.has(e[1]) ? '' : 'soft' }), chips('path', P, { none: 'Empty' }), chips('out', O.map(o => o.join(' and ')), { none: 'Nothing found yet' })]; };
    const add = (x, h, n) => { P.push(x); s('choose', h, n, ...v()); }, undo = (h, n) => { P.pop(); s('undo', h, n, ...v()); }, keep = (h, n) => { O.push([...P]); s('save', h, n, ...v()); };
    s('init', 'Nothing is chosen yet', 'We start at the top of the tree. path is what we’ve chosen so far.', ...v());
    add(1, 'Choose the 1', 'Now we need one more number, and it has to be larger than 1. So we never get the same pair twice.'); add(2, 'Choose the 2', 'path has two numbers now.'); keep('Save 1 and 2', 'It’s complete, so we save a **copy** of it.');
    undo('Undo the 2', 'Take the 2 off again. Now path looks **exactly like before**, and we can try something else.'); add(3, 'Choose the 3 instead', 'The same place in the tree, but another choice.'); keep('Save 1 and 3', 'That’s complete, too.');
    undo('Undo the 3', 'There’s no number after the 3, so we’re done here.'); undo('Undo the 1', 'All the pairs with a 1 are finished. We’re back at the top.');
    add(2, 'Choose the 2', 'From here, only the 3 is left.'); add(3, 'Choose the 3', 'path has two numbers again.'); keep('Save 2 and 3', 'That’s the third pair.');
    undo('Undo the 3', 'One step back.'); undo('Undo the 2', 'And one more.'); add(3, 'Choose the 3', 'After it, there’s nothing left to choose. So this is a **dead end**.'); undo('Undo the 3', 'We turn around, and we’ve seen everything.');
    s('done', 'Three ways', 'One list was enough for all of them, because we undid every choice. 🎉', ...v()); return O; },
  tip: 'Choose, go on, undo. After the undo, everything is as it was before.',
  quiz: [['What happens if you forget path.pop()?', ['Old choices stay in path, so the next ways are wrong', 'It only gets a bit slower', 'Nothing'], 0, 'Then path would have the 2 and the 3 in it, although you only wanted to try the 3.'], ['Why do we go on with choose(num + 1)?', ['To make path shorter', 'So that we never pick a smaller number later, and get each pair only once', 'Because Python counts from 0'], 1, 'Otherwise, you’d find 1 and 2, but also 2 and 1.']],
  first: [78, 39, 46] }))(KIT);
