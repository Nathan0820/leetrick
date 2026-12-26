// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ row, chips }) => ({
  title: 'What are arrays and hash maps?', test: 'firstUnique("abcab")', fig: 'Which letter comes only once? Return its index.', ask: 'An **array** keeps things in order. A **hash map** finds things quickly. Together, they solve more problems than anything else.',
  what: ['An array (a list in Python) is a row of numbered boxes. If you know the **number of the box**, you get its content at once. If you only know the content, you have to look into every box.', 'A hash map (a `dict` in Python) is like a coat check: you give a key, and you get what belongs to it. You don’t have to search. A **set** is the same without values. It only knows if something is there.'],
  ops: [['Read the box with number i', 'nums[i]', 'O(1)'], ['Is x in the list?', 'x in nums', 'O(n)'], ['Is x in the set?', 'x in seen', 'O(1)'], ['Look up what belongs to x', 'count.get(x, 0)', 'O(1)'], ['Sort the list', 'nums.sort()', 'O(n log n)']],
  use: ['You ask “have I seen this before?”', 'You count how often something comes', 'You need a partner for each number', 'You put things that are alike into groups'],
  trap: 'A list can’t be a key, because it can change. Use a tuple instead: `tuple(nums)`.',
  code: `def firstUnique(word):
    count = {}¤init
    for letter in word:¤count
        count[letter] = count.get(letter, 0) + 1¤count!
    for i, letter in enumerate(word):¤look
        if count[letter] == 1:¤look
            return i¤look
    return -1`,
  run(s) { const W = [...'abcab'], C = {}, v = is => [row(W, { label: 'The word', is, names: true }), chips('count', Object.entries(C), { none: 'Nothing counted yet' })];
    s('init', 'An empty map', 'We’ll keep a counter for each letter. It’s empty for now.', ...v({}));
    W.forEach((c, i) => { const old = C[c]; C[c] = (old || 0) + 1; s('count', old ? `Another ${c}` : `${c} is new`, old ? `We’ve seen **${c}** before. The map finds its counter at once, and now it says **${C[c]}**.` : `**${c}** isn’t in the map yet, so \`get\` gives us 0. Now its counter is **1**.`, ...v({ now: i })); });
    for (const i of [0, 1]) s('look', `${W[i]} comes twice`, `Walk through the word again. The counter of **${W[i]}** says 2, so go on.`, ...v({ now: i })); s('look', 'c comes only once', 'The counter of **c** says 1. That’s our letter, at index **2**. 🎉', ...v({ hit: 2 })); return 2; },
  tip: 'Two short walks are still O(n). A walk inside another walk is O(n²).',
  quiz: [['Why don’t we just search the word again for each letter?', ['Each search is a walk through the whole word, so it’s O(n²)', 'Because a string can’t be searched', 'The answer would be wrong'], 0, 'It would work, but it’s slow. The map remembers the counters, so each question costs only O(1).'], ['You want to know if a number is in a big collection, again and again. What do you use?', ['A list', 'A sorted string', 'A set'], 2, 'A set answers in O(1). A list has to look at every number.']],
  first: [217, 242, 1] }))(KIT);
