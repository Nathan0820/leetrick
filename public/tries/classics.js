// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
208: { under: 'count-at-every-door', emoji: '🌳', test: 'run("insert car", "insert cat", "insert do", "search car", "search ca", "startsWith ca", "search dog")', cost: 'O(L) for a word with L letters, no matter how many words there are.',
  ask: 'Build a tree of words with three operations: insert a word, search for a whole word, and ask if any word begins with a prefix.',
  idea: ['Each letter is a step down, and words with the same beginning **share their path**. “car” and “cat” only part ways at the last letter.', 'To know that a word **ends** at a place, and doesn’t just pass through, you need a **flag** there. That’s the only difference between `search` and `startsWith`. In Python, a node can simply be a dictionary.'],
  code: `class Trie:
    def __init__(self):
        self.root = {}¤init
    def insert(self, word):
        node = self.root¤insert
        for letter in word:¤insert
            node = node.setdefault(letter, {})¤insert!
        node['end'] = True  # a word ends here¤insert
    def _walk(self, text):
        node = self.root¤walk
        for letter in text:¤walk
            if letter not in node:¤walk
                return None¤walk
            node = node[letter]¤walk
        return node¤walk
    def search(self, word):
        node = self._walk(word)¤search
        return node is not None and 'end' in node¤search
    def startsWith(self, prefix):
        return self._walk(prefix) is not None¤starts`,
  run(s) { const at = { '•': [45, 0], c: [20, 55], a: [20, 110], r: [0, 165], t: [40, 165], d: [75, 55], o: [75, 110] }, E = [['•', 'c'], ['c', 'a'], ['a', 'r'], ['a', 't'], ['•', 'd'], ['d', 'o']], O = []; let on = ['•']; const v = (is = {}) => [net(at, E.filter(e => on.includes(e[1])), { is: { ...is, none: k => !on.includes(k), hit: k => 'rto'.includes(k) } }), chips('Answers', O, { none: 'None yet' })]; s('init', 'Only the root is there. A flag will mean: a word ends here.', ...v()); on.push('c', 'a', 'r'); s('insert', '**insert car**: three new nodes, and a flag at the r.', ...v({ now: ['c', 'a'] })); on.push('t'); s('insert', '**insert cat**: “ca” is already there. Only the t is new.', ...v({ a: ['c', 'a'] })); on.push('d', 'o'); s('insert', '**insert do**: a new branch.', ...v({ now: 'd' })); O.push('true'); s('search', '**search car**: the path is there, and it ends with a flag. Yes!', ...v({ now: ['c', 'a', 'r'] })); O.push('false'); s('search', '**search ca**: the path is there, but **without a flag**. So it’s not a word.', ...v({ now: ['c'], bad: 'a' })); O.push('true'); s('starts', '**startsWith ca**: here, the flag doesn’t matter. Yes!', ...v({ now: ['c', 'a'] })); O.push('false'); s('walk', '**search dog**: after the o, there’s no g. The path ends, so no. 🎉', ...v({ now: 'd', bad: 'o' })); return [true, false, true, false]; } },
211: { under: 'carry-your-mistakes', emoji: '🃏', test: 'run("add bad", "add mad", "search .ad", "search b..", "search .o.")', cost: 'O(L) without dots. Each dot can multiply the paths by up to 26.',
  ask: 'Add words, and search for words. In a search, a **dot** can stand for any letter.',
  idea: ['It’s a normal trie. A letter gives you exactly one way down. But at a dot, you don’t know the way, so **try all the children**.', 'Recursion does this very elegantly: “does the rest of the pattern fit from this child on?” It’s enough if **one** of them says yes.'],
  code: `class WordDictionary:
    def __init__(self):
        self.root = {}¤add
    def addWord(self, word):
        node = self.root¤add
        for letter in word:¤add
            node = node.setdefault(letter, {})¤add
        node['end'] = {}¤add
    def search(self, word):
        def matches(node, i):
            if i == len(word):¤end
                return 'end' in node¤end
            if word[i] != '.':¤letter
                return (word[i] in node¤letter
                        and matches(node[word[i]], i + 1))¤letter
            return any(matches(child, i + 1)¤dot!
                       for letter, child in node.items()¤dot
                       if letter != 'end')¤dot
        return matches(self.root, 0)`,
  run(s) { const at = { '•': [50, 0], b: [20, 55], m: [80, 55], 'a': [20, 110], 'a ': [80, 110], d: [20, 165], 'd ': [80, 165] }, E = [['•', 'b'], ['b', 'a'], ['a', 'd'], ['•', 'm'], ['m', 'a '], ['a ', 'd ']], O = [], v = (is = {}) => [net(at, E, { is: { ...is, hit: ['d', 'd '] } }), chips('Answers', O, { none: 'None yet' })]; s('add', 'We’ve added “bad” and “mad”. The flags say that a word ends there.', ...v()); s('dot', '**search .ad**: the dot fits everything, so try b, and then m if you still need it.', ...v({ now: ['b', 'm'] })); s('letter', 'Then a and d: from b, that works right away.', ...v({ now: ['b', 'a', 'd'] })); O.push('true'); s('end', 'The pattern is finished, and there’s a flag. **Yes!**', ...v({ now: ['b', 'a', 'd'] })); O.push('true'); s('end', '**search b..**: only the b, and after that, any path. It ends at the d, so yes.', ...v({ now: ['b', 'a', 'd'] })); s('dot', '**search .o.**: again, both b and m are possible. First the b.', ...v({ now: ['b', 'm'] })); O.push('false'); s('letter', 'But neither of them has an **o** below it. So no. 🎉', ...v({ bad: ['b', 'm'] })); return [true, true, false]; } },
212: 'saw-off-the-branch',
}))(KIT);
