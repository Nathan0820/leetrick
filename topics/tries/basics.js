// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ net, chips, row }) => ({
  title: 'What is a trie?', test: 'hasPrefix(["car", "cat", "dog"], "ca")', fig: 'Does one of the words car, cat and dog begin with “ca”?', ask: 'A trie is a **tree of letters**. Words with the same beginning share the same way.',
  what: ['Your phone does this when you type: with each letter, you go one step down, and everything below is a word that’s still possible. The word itself isn’t written anywhere. It’s the **way** from the top.', 'In Python, a trie can be made of dicts: each node is a dict from a letter to the next node. A small mark says that a word **ends** here.'],
  ops: [['Add a word with k letters', 'node = node.setdefault(c, {})', 'O(k)'], ['Look up a word', 'if c not in node: return False', 'O(k)'], ['Is there a word with this beginning?', 'the same, without the end mark', 'O(k)']],
  use: ['The problem says “prefix” or “starts with”', 'You check many words against one text', 'You search for words in a grid', 'You want the best partner for an XOR, bit by bit'],
  trap: '“ca” is a beginning, but it isn’t a word here. For whole words, you also need to check the **end mark**.',
  code: `def hasPrefix(words, prefix):
    root = {}¤init
    for word in words:
        node = root¤add
        for letter in word:¤add
            node = node.setdefault(letter, {})¤add!
        node['end'] = True¤add
    node = root¤top
    for letter in prefix:
        if letter not in node:¤step
            return False
        node = node[letter]¤step
    return True¤done`,
  run(s) { const at = { '·': [50, 0], c: [26, 58], d: [78, 58], a: [26, 116], o: [78, 116], r: [8, 174], t: [44, 174], g: [78, 174] }, E = [['·', 'c'], ['c', 'a'], ['a', 'r'], ['a', 't'], ['·', 'd'], ['d', 'o'], ['o', 'g']], have = new Set('·');
    const v = (now, on = '', w = []) => [net(at, E.filter(e => have.has(e[1])), { label: 'The trie. A green node ends a word', is: { none: k => !have.has(String(k)), now: k => String(k) === now, a: k => on.includes(k), hit: k => 'rtg'.includes(k) }, line: e => on.includes(e[1]) ? 'good' : '' }), chips('words', w, { none: 'None yet' })];
    s('init', 'Only the root', 'The trie is empty. The root at the top stands for “no letters yet”.', ...v('·'));
    for (const c of 'car') have.add(c); s('add', 'Add car', 'Three letters, three steps down. At the **r**, we set the end mark.', ...v('r', 'ca', ['car']));
    have.add('t'); s('add', 'Add cat', 'The c and the a are **already there**, so we just walk along. Only the t is new.', ...v('t', 'ca', ['car', 'cat']));
    for (const c of 'dog') have.add(c); s('add', 'Add dog', 'No word began with a d so far. So it gets its own branch.', ...v('g', 'do', ['car', 'cat', 'dog']));
    const W = ['car', 'cat', 'dog']; s('top', 'Back to the root', 'Now we search for “ca”. Every search begins at the root.', ...v('·', '', W));
    s('step', 'Go to the c', 'Is there a c below the root? Yes.', ...v('c', '', W)); s('step', 'Go to the a', 'Is there an a below the c? Yes.', ...v('a', 'c', W));
    s('done', 'Yes, there is one', 'We needed only **2 steps**. With a million words, it would still be 2. 🎉', ...v('a', 'c', W)); return true; },
  tip: 'The time depends on the length of the word, and not on how many words there are.',
  quiz: [['You add “care” to this trie. How many new nodes do you need?', ['4', '1', '0'], 1, 'c, a and r are already there. Only the e is new.'], ['Why do we need the end mark?', ['To save space', 'So that we can tell the word “car” from the beginning “ca”', 'To make it faster'], 1, 'Both are ways in the trie, but only one of them is a word.']],
  first: [208, 211, 212] }))(KIT);
