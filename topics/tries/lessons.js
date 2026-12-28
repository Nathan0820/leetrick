// Every lesson: the trick, a LeetCode problem, Python code, a step generator, a quiz and practice links.
// In `code`, text after ¤ is a tag; a step names a tag to say which lines are running (one tag can mark several lines).
// Each step is add(tag, note, stage, memory, options). Text fields use `code` and **bold**.

const md = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/`([^`]+)`/g, (_, c) => `<code${c.length < 19 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*([^*]+)\*\*/g, (_, b) => `<b${/^\S+ .{1,9}$/.test(b) ? ' class="nb"' : ''}>${b}</b>`);
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const num = x => String(x).replace('-', '−');
const list = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0];
const an = c => `${'aeioflmnrsx'.includes(c) ? 'an' : 'a'} ${c}`;
const s1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ---------- small parts ----------
const panel = (icon, title, html) => `<p>${icon} ${title}</p>${html}`;
const chips = (list, none = 'Nothing yet') => `<div class="chips">${list.map(([k, v, c = '']) => `<span class="chip ${c}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>`).join('')}${list.length ? '' : `<em>${none}</em>`}</div>`;
const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>`;

// ---------- drawings ----------
// T: nodes { v, p, d, x } = value, parent (index or −1), depth and column. cls(i) can be 'none' to hide a node.
function tree(T, { w, cls = () => '', sub, H = sub ? 70 : 58 } = {}) {
  const h = Math.max(...T.map(t => t.d)) * H + (sub ? 62 : 42), seen = i => i >= 0 && cls(i) !== 'none', X = i => T[i].x + .5, Y = i => T[i].d * H + 20;
  return `<div class="tree" style="--w:${w};height:${h}px"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${T.map((t, i) => seen(i) && seen(t.p) ? `<path d="M${X(t.p)} ${Y(t.p)}L${X(i)} ${Y(i)}"/>` : '').join('')}</svg>${T.map((t, i) => seen(i) ? `<div class="cell ${cls(i)}" style="left:${X(i) / w * 100}%;top:${Y(i)}px">${num(t.v)}</div>${sub ? `<small style="left:${X(i) / w * 100}%;top:${Y(i) + 21}px">${sub(i)}</small>` : ''}` : '').join('')}</div>`;
}
// The whole trie of some words (strings, or lists of tokens), laid out once. path(word) gives the nodes from the root as far as it goes, id(word) the last one or −1.
function plant(words, label = x => x) {
  const T = [{ v: '•', p: -1, d: 0 }], kid = [{}];
  for (const word of words) { let i = 0; for (const c of word) { if (!(c in kid[i])) { kid[i][c] = T.length; T.push({ v: label(c), p: i, d: T[i].d + 1 }); kid.push({}); } i = kid[i][c]; } }
  let w = 0; (function lay(i) { const k = Object.keys(kid[i]).sort().map(c => kid[i][c]); k.forEach(lay); T[i].x = k.length ? (T[k[0]].x + T[k.at(-1)].x) / 2 : w++; })(0);
  const path = word => { const out = [0]; for (const c of word) { const j = kid[out.at(-1)][c]; if (j === undefined) break; out.push(j); } return out; };
  // born = a set of nodes that exist, on = the path we walk (last one yellow), mark(i) = extra classes
  const draw = ({ born, on = [], mark = () => '', sub, H, hot = 'now', lab } = {}) => (lab ? `<p class="lab">${lab}</p>` : '') + tree(T, { w, H, sub, cls: i => born && !born.has(i) ? 'none' : `${i === on.at(-1) ? hot : on.includes(i) ? 'a' : ''} ${mark(i)}` });
  return { T, path, draw, id: word => { const p = path(word); return p.length === word.length + 1 ? p.at(-1) : -1; }, leaf: i => !Object.keys(kid[i]).length };
}
// bars: [from, to, class, text] line up under the cells; room reserves space for them.
function row(arr, { label = '', cls = () => '', names, bars, room = 0, max = 60 } = {}) {
  const cols = `style="grid-template-columns:repeat(${arr.length},minmax(0,${max}px))`;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="row" ${cols}">${arr.map((v, i) => `<div class="cell ${cls(i)}">${v}</div>`).join('')}${names ? names.map(x => `<small>${x}</small>`).join('') : ''}</div>${room
    ? `<div class="row bars" ${cols};min-height:${room * 27}px">${(bars || []).map(([a, b, c, t]) => `<i class="${c}" style="grid-column:${a + 1}/${b + 2}">${t}</i>`).join('')}</div>` : ''}</div>`;
}
const grid = (m, cls, max = 60) => `<div class="grid" style="grid-template-columns:repeat(${m[0].length},minmax(0,${max}px))">${m.map((r, i) => r.map((v, j) => `<div class="cell ${cls(i, j)}">${v}</div>`).join('')).join('')}</div>`;
// A word that we read, letter by letter: i = the current one.
const read = (word, i = -1, label = 'The word', c = 'now') => row([...word], { label, max: 48, cls: k => k < i ? 'a' : k === i ? c : '' });

const LESSONS = [
// ------------------------------------------------------------------ what the nodes remember
{
  id: 'count-at-every-door', emoji: '🚪', name: 'Count at every door', group: 'Let the nodes remember',
  signal: 'How many words start like this?', lc: [2416, 'Sum of Prefix Scores of Strings', 'sum-of-prefix-scores-of-strings', 'Hard'],
  idea: ['You know the plain trie: every word walks down, letter by letter, and words with the same beginning share their path. But a plain node only says “somebody was here”. Let it say **how many**.',
    'It costs one line. While a word walks down, it adds 1 at every node it passes. Afterward, the number at a node tells you how many words **start with this prefix**. You don’t have to look at the words below.',
    'That’s the idea behind this whole group: put the answer **into the node** while you build. Then a question is only a walk down, and it doesn’t matter if there are ten words or a million.'],
  edge: 'The letters of the words.', node: 'How many words came through.', why: 'A word passes a node exactly if it starts with the prefix of that node.', cost: 'O(total number of letters) to build, and O(length) per question.',
  problem: 'The score of a prefix is the number of words that start with it. For each word, add up the scores of all its prefixes. Here: `tea, ten, to, in`.',
  trap: 'If you keep counts in the same dictionary as the letters, use a key that’s **never a letter**, like `#`. With `n` as the key, the word “ten” breaks everything.',
  code: `def sumPrefixScores(words):
    root = {}¤init
    for word in words:
        node = root
        for letter in word:
            node = node.setdefault(letter, {'#': 0})¤add
            node['#'] += 1¤add

    def score(word):
        node, total = root, 0
        for letter in word:
            node = node[letter]¤sum
            total += node['#']¤sum
        return total
    return [score(word) for word in words]¤done`, jump: 'Next word ⏭',
  run(add) {
    const W = ['tea', 'ten', 'to', 'in'], P = plant(W), n = P.T.map(() => 0), born = new Set([0]), out = [];
    const view = (w, i, on, hot) => read(w || '???', i) + P.draw({ born, on, hot, sub: k => k && n[k] ? n[k] : '' });
    const m = () => panel('📜', 'Scores', chips(out.map((o, i) => [W[i], o])));
    add('init', 'Four words. Each one walks down from the root, and leaves a mark at every node.', view('', -1, [0]), m());
    for (const w of W) { const p = P.path(w); p.forEach(i => { born.add(i); if (i) n[i]++; }); add('add', { tea: '**tea** walks down. All three nodes are new, and each one counts **1**.', ten: '**ten** starts like tea. So t and e go up to **2**, and only the n is new.', to: '**to** shares only the t, and that’s **3** now.', in: '**in** starts somewhere else completely.' }[w], view(w, 9, p), m(), { g: 1 }); }
    for (const w of W) { const p = P.path(w).slice(1), s = p.map(i => n[i]), t = s.reduce((a, b) => a + b); out.push(t); add('sum', `Walk down with **${w}** again, and collect: ${s.join(' + ')} = **${t}**.`, view(w, 9, [0, ...p], 'hit'), m(), { g: 1 }); }
    add('done', `The scores are **${out.join(', ')}**. We never compared two words with each other. 🎉`, view('', -1, [0]) + facts({ Scores: out.join(', ') }), m(), { win: 1 });
    return out;
  }, expect: [6, 6, 4, 2],
  quiz: [['A node has the count 1. What do you know?', ['It’s a leaf, so nothing comes below it', 'Exactly one word starts with this prefix', 'The prefix itself is one of the words'], 1, 'That’s also the shortest beginning that belongs to only one word. Try it in the game at the front! ✒️'],
    ['How do you **remove** a word again?', ['Build the whole trie again, without that word', 'Delete all the nodes on its path', 'Walk down, and take 1 away at every node'], 2, 'If a count reaches 0, treat the node as if it weren’t there. We’ll use that later.']],
  practice: [[720, 'Longest Word in Dictionary', 'longest-word-in-dictionary', 'Medium'], [2185, 'Counting Words With a Given Prefix', 'counting-words-with-a-given-prefix', 'Easy'], [1804, 'Implement Trie II (Prefix Tree)', 'implement-trie-ii-prefix-tree', 'Medium', 1], [1858, 'Longest Word With All Prefixes', 'longest-word-with-all-prefixes', 'Medium', 1]],
},
{
  id: 'stop-at-the-first-flag', emoji: '🚩', name: 'Stop at the first flag', group: 'Let the nodes remember',
  signal: 'The shortest prefix that’s in a list', lc: [648, 'Replace Words', 'replace-words', 'Medium'],
  idea: ['You have a list of short words, and you want to know: does this long word **start with one of them**? And if there are several, which one is the shortest?',
    'Put the short words into a trie, and plant a **flag** where each one ends. Now walk down with the long word. The shorter a word is, the higher its flag stands. So the first flag you meet is the shortest one, and you can stop.',
    'Three things can happen on the way. You meet a flag: done. There’s no path for the next letter: no short word fits. Or your word is over before you meet a flag: also nothing. Think of all three, and you’ll never have a bug here.'],
  edge: 'The letters of the short words.', node: 'A flag with the word that ends here, or nothing.', why: 'On the way down, prefixes come in the order of their length.', cost: 'O(length) per word. It doesn’t matter how many short words there are.',
  problem: 'Replace each word in the sentence with the shortest root that it starts with. Here: the roots `cat, ca, be` and the sentence `cattle been barking`.',
  trap: 'Store the **whole word** in the flag, and not only `True`. Then you don’t have to put the letters together again.',
  code: `def replaceWords(dictionary, sentence):
    root = {}
    for word in dictionary:
        node = root
        for letter in word:
            node = node.setdefault(letter, {})¤flag
        node['#'] = word¤flag

    def shorten(word):
        node = root
        for letter in word:
            if letter not in node:¤off
                break¤off
            node = node[letter]¤walk
            if '#' in node:¤stop
                return node['#']¤stop
        return word¤off
    return ' '.join(map(shorten, sentence.split()))¤done`, jump: 'Next word ⏭',
  run(add) {
    const R = ['cat', 'ca', 'be'], S = ['cattle', 'been', 'barking'], P = plant(R), flags = new Set(), born = new Set([0]), out = [];
    const view = (w, i, on, c) => read(w || '???', i, 'The word', c) + P.draw({ born, on, mark: k => flags.has(k) ? 'end' : '' });
    const m = () => panel('📜', 'The new sentence', chips(out.map(o => [o])));
    for (const w of R) { P.path(w).forEach(i => born.add(i)); flags.add(P.id(w)); add('flag', { cat: 'Put **cat** into the trie. The double ring is its flag.', ca: '**ca** needs no new nodes, only a flag in the middle of the path.', be: 'And **be** on a new path.' }[w], view(w, 9, P.path(w)), m()); }
    for (const w of S) {
      const p = [0]; for (let i = 0; ; i++) {
        const q = P.path(w.slice(0, i + 1)); if (q.length < i + 2) { out.push(w); add('off', `**${w}**: there’s no path for the ${w[i]}. So no root fits, and the word stays as it is.`, view(w, i, p, 'bad'), m(), { g: 1 }); break; }
        p.push(q.at(-1)); if (flags.has(p.at(-1))) { const r = w.slice(0, i + 1); out.push(r); add('stop', `The ${w[i]}, and there’s a **flag**: ${r}. ${r === 'ca' ? 'Below it, there’s also cat. But ca is shorter, so we don’t go on.' : 'Stop here.'}`, view(w, i, p), m(), { g: 1 }); break; }
        add('walk', `**${w}**: go down to the ${w[i]}. No flag here.`, view(w, i, p), m());
      }
    }
    add('done', `The new sentence is **${out.join(' ')}**. 🎉`, view('', -1, [0]) + facts({ Sentence: out.join(' ') }), m(), { win: 1 });
    return out.join(' ');
  }, expect: 'ca be barking',
  quiz: [['What if you want the **longest** root that fits?', ['Go on after a flag, and remember the last one', 'Turn all the words around before you put them in', 'Sort the roots by length, and start with the longest'], 0, 'You stop only when there’s no path anymore. The last flag was the longest.'],
    ['Is `cat` ever used if `ca` is in the list, too?', ['Yes, for every word that starts with cat', 'Only if cat comes first in the list', 'No, never'], 2, 'Every word that starts with cat also starts with ca. You could leave cat out completely.']],
  practice: [[208, 'Implement Trie (Prefix Tree)', 'implement-trie-prefix-tree', 'Medium'], [1455, 'Check If a Word Occurs As a Prefix of Any Word in a Sentence', 'check-if-a-word-occurs-as-a-prefix-of-any-word-in-a-sentence', 'Easy'], [720, 'Longest Word in Dictionary', 'longest-word-in-dictionary', 'Medium']],
},
{
  id: 'send-the-difference', emoji: '💰', name: 'Send only the difference', group: 'Let the nodes remember',
  signal: 'Values change, and you need sums of a prefix', lc: [677, 'Map Sum Pairs', 'map-sum-pairs', 'Medium'],
  idea: ['Each word has a value, and people ask for the sum of all words that start with a prefix. So every node keeps a **sum** instead of a count. That’s easy, until somebody changes a value.',
    'If `ape` was worth 3 and is now worth 1, then all the sums on its path are wrong. Do you have to add up everything below again? No! You know exactly how wrong they are: by **−2**.',
    'So keep the old value of each word in a normal dictionary. When a new value comes, calculate the difference, and send **only that** down the path. The same trick works for every sum that you keep in many places.'],
  edge: 'The letters of the keys.', node: 'The sum of all values below it.', why: 'If one part of a sum changes by d, the sum changes by d.', cost: 'O(length) for a change and for a question.',
  problem: '`insert` gives a key a value, and an old value is replaced. `sum` returns the total of all keys with this prefix. Here: `ape` = 3, `apt` = 4, and later `ape` = 1.',
  trap: 'Without the dictionary of old values, an update is counted **twice**: 3 + 1, and not 1.',
  code: `class MapSum:
    def __init__(self):
        self.root, self.value = {}, {}¤init

    def insert(self, key, val):
        diff = val - self.value.get(key, 0)¤diff
        self.value[key] = val¤diff
        node = self.root
        for letter in key:
            node = node.setdefault(letter, {'#': 0})¤add
            node['#'] += diff¤add

    def sum(self, prefix):
        node = self.root
        for letter in prefix:
            if letter not in node:
                return 0
            node = node[letter]¤ask
        return node['#']¤ask`, jump: 'Next call ⏭',
  run(add) {
    const P = plant(['ape', 'apt']), n = P.T.map(() => 0), born = new Set([0]), val = {}, out = [];
    const view = (call, on, hot) => `<p class="op">${call}</p>` + P.draw({ born, on, hot, sub: k => k && born.has(k) ? num(n[k]) : '' });
    const m = () => panel('📒', 'Values now', chips(Object.entries(val))) + panel('📜', 'Answers', chips(out.map(o => [o])));
    add('init', 'A trie with sums, and a dictionary for the values.', view('MapSum()', [0]), m());
    const ins = (k, v) => { const old = val[k], d = v - (old || 0); val[k] = v; add('diff', old === undefined ? `**${k}** is new, so the old value is 0. The difference is **+${d}**.` : `**${k}** was ${old} and is now ${v}. So the difference is **${num(d)}**.`, view(`insert("${k}", ${v})`, [0]), m(), { g: 1 }); const p = P.path(k); p.forEach(i => { born.add(i); if (i) n[i] += d; }); add('add', `Send the ${d > 0 ? '+' : ''}${num(d)} down the path. Every node on it changes by that.`, view(`insert("${k}", ${v})`, p), m()); };
    const ask = pre => { const i = P.id(pre); out.push(n[i]); add('ask', `Walk down to **${pre}**. The sum is already there: **${n[i]}**.`, view(`sum("${pre}")`, P.path(pre), 'hit'), m(), { g: 1 }); };
    ins('ape', 3); ask('ap'); ins('apt', 4); ask('ap'); ins('ape', 1); ask('ap');
    add('ask', `The answers were **${out.join(', ')}**. For the change, we never looked at apt. 🎉`, view('Done', [0]) + facts({ Answers: out.join(', ') }), m(), { win: 1 });
    return out;
  }, expect: [3, 7, 5],
  quiz: [['`ape` is 5. Then comes `insert("ape", 5)` again. What’s sent down?', ['5', '10', '0'], 2, 'Nothing has changed, so no sum may change.'],
    ['Does this also work if each node keeps the **largest** value?', ['Yes, in the same way with a difference', 'Only if the values never get smaller', 'No, a node can only keep sums and counts'], 1, 'If the largest one shrinks, you’d have to find the second largest. A difference doesn’t tell you that.']],
  practice: [[2349, 'Design a Number Container System', 'design-a-number-container-system', 'Medium'], [211, 'Design Add and Search Words Data Structure', 'design-add-and-search-words-data-structure', 'Medium'], [1166, 'Design File System', 'design-file-system', 'Medium', 1]],
},
{
  id: 'keep-the-best-three', emoji: '🔎', name: 'Keep the best three', group: 'Let the nodes remember',
  signal: 'Suggestions while somebody is typing', lc: [1268, 'Search Suggestions System', 'search-suggestions-system', 'Medium'],
  idea: ['You type a letter into a shop’s search box, and three suggestions show up. Then the next letter, and three new ones. How is that so fast? With a plain trie, you’d have to search everything **below** the node after each letter.',
    'But the shop shows only three. So let each node keep **its three best words**, ready to be shown. Typing a letter is then just one step down.',
    'And how do you find the best three? Here, best means first in the alphabet. So **sort the words first**, and put them in one by one. The first three that pass a node are its best three, and all the later ones find the list full.'],
  edge: 'The letters of the products.', node: 'A list with up to three words.', why: 'If words arrive from best to worst, the first three are the best three.', cost: 'O(n log n) to sort, O(all letters) to build, and O(1) for each typed letter.',
  problem: 'After each typed letter, suggest up to three products with this beginning, first in the alphabet. Here: `box, bat, bus, bag, bed`, and somebody types `bat`.',
  trap: 'After a letter that doesn’t fit, there are no suggestions anymore. Even if the **next** letter exists somewhere, you mustn’t start again at the root.',
  code: `def suggestedProducts(products, searchWord):
    products.sort()¤sort
    root = {}
    for word in products:
        node = root
        for letter in word:
            node = node.setdefault(letter, {'#': []})
            if len(node['#']) < 3:
                node['#'].append(word)¤keep
    result, node = [], root
    for letter in searchWord:
        node = node.get(letter, {})¤type
        result.append(node.get('#', []))¤type
    return result¤done`, jump: 'Next letter ⏭',
  run(add) {
    const W = ['box', 'bat', 'bus', 'bag', 'bed'], S = [...W].sort(), P = plant(W), born = new Set([0]), best = P.T.map(() => []), out = [], q = 'bat';
    const view = (typed, on, hot) => read(q, typed, 'Typed so far', 'ghost') + P.draw({ born, on, hot }); const m = i => panel('🔎', i ? `The list at ${i}` : 'The list', chips((i ? best[P.id(i)] : []).map(w => [w]), i ? 'Empty' : 'Nobody is asking'));
    add('sort', `Sort first: **${S.join(', ')}**. So the best ones come first.`, view(0, [0]), m());
    for (const w of S) { const p = P.path(w), full = best[p[1]].length === 3; p.forEach(i => { born.add(i); if (i && best[i].length < 3) best[i].push(w); }); add('keep', full ? `**${w}** comes, but the list at b is already full. It only gets into the lists further down.` : `**${w}** walks down and writes itself into every list that has room.`, view(0, p), m('b'), { g: w === 'box' }); }
    [...q].forEach((c, i) => { const pre = q.slice(0, i + 1), b = best[P.id(pre)]; out.push([...b]); add('type', `Somebody types **${c}**. One step down, and the list is ready: **${b.join(', ')}**.`, view(i + 1, P.path(pre), 'hit'), m(pre), { g: 1 }); });
    add('done', `Three letters, three steps. No search at all while typing. 🎉`, view(3, P.path(q), 'hit'), m(q), { win: 1 });
    return out;
  }, expect: [['bag', 'bat', 'bed'], ['bag', 'bat'], ['bat']],
  quiz: [['You want the three **most popular** words at each node. What changes?', ['Sort by popularity before you put them in', 'Keep all the words, and sort them at every step', 'Nothing, the code already does that'], 0, 'Best first, whatever “best” means.'],
    ['Is there also a way without any trie?', ['Yes, with two nested loops over the letters', 'Yes, with binary search in the sorted list', 'No, you need the shared nodes'], 1, 'All words with the same beginning stand next to each other in a sorted list. Find the first one, and look at three.']],
  practice: [[692, 'Top K Frequent Words', 'top-k-frequent-words', 'Medium'], [720, 'Longest Word in Dictionary', 'longest-word-in-dictionary', 'Medium'], [642, 'Design Search Autocomplete System', 'design-search-autocomplete-system', 'Hard', 1]],
},
// ------------------------------------------------------------------ what to write into the trie
{
  id: 'write-it-backward', emoji: '🔙', name: 'Write it backward', group: 'Choose what you write',
  signal: 'It’s about how words end', lc: [820, 'Short Encoding of Words', 'short-encoding-of-words', 'Medium'],
  idea: ['A trie is great with beginnings, and useless with **endings**. The words `time` and `lime` look very similar, but in a trie they’re in different corners. The cure is simple: put the words in **from back to front**.',
    'Now words with the same ending share a path. And what does it mean if one word is the ending of another one? Then it sits in the middle of the longer one’s path. It’s **not a leaf**.',
    'So in this problem, you need only the leaves. A word that isn’t a leaf is already hidden at the end of a longer word, and costs nothing.'],
  edge: 'The letters, from the last one to the first.', node: 'Nothing! We only ask if it has children.', why: 'A word is the ending of another word exactly if its node has something below it.', cost: 'O(total number of letters).',
  problem: 'Write all words into one string, each with a `#` at the end. A word may hide at the end of another one: `me` is already in `time#`. How short can the string be? Here: `time, me, lime, bell`.',
  trap: 'If a word appears twice, its leaf is counted twice. So drop the repeated words first, with `dict.fromkeys` or a **set**.',
  code: `def minimumLengthEncoding(words):
    root, ends = {}, []¤init
    for word in dict.fromkeys(words):  # no word twice
        node = root
        for letter in reversed(word):
            node = node.setdefault(letter, {})¤add
        ends.append((node, len(word) + 1))¤add
    return sum(size for node, size in ends
               if not node)¤done`, jump: 'Next word ⏭',
  run(add) {
    const W = ['time', 'me', 'lime', 'bell'], back = w => [...w].reverse().join(''), P = plant(W.map(back)), born = new Set([0]), ends = []; let total = 0; const good = new Set();
    const view = (w, on) => read(w ? back(w) : '???', w ? 9 : -1, 'The word, from the back') + P.draw({ born, on, mark: i => `${ends.some(e => P.id(back(e)) === i) ? 'end' : ''} ${good.has(i) ? 'hit' : ''}` });
    const m = () => panel('📜', 'What we have to write', chips(W.filter(w => good.has(P.id(back(w)))).map(w => [w + '#', w.length + 1])));
    add('init', 'It’s all about endings, so we read every word **from the back**.', view('', [0]), m());
    for (const w of W) { P.path(back(w)).forEach(i => born.add(i)); ends.push(w); add('add', { time: '**time** goes in as e, m, i, t.', me: '**me** is e, m. No new nodes at all: it’s hidden in time.', lime: '**lime** shares e, m, i, and then it branches off.', bell: '**bell** ends in a completely different way.' }[w], view(w, P.path(back(w))), m(), { g: 1 }); }
    for (const w of W) { const i = P.id(back(w)); if (P.leaf(i)) { good.add(i); total += w.length + 1; } add('done', P.leaf(i) ? `**${w}** ends at a leaf, so we have to write it: ${w.length} letters and a #.` : `**${w}** isn’t a leaf. It costs **nothing**.`, view(w, P.path(back(w))), m()); }
    add('done', `**time#lime#bell#** has ${total} characters, and me is in it for free. 🎉`, view('', []) + facts({ Length: total }), m(), { win: 1 });
    return total;
  }, expect: 15,
  quiz: [['Which of these questions needs a trie of **reversed** words?', ['Which words begin with the same three letters?', 'Is this exact word in the list?', 'Which file names end in “.pdf”?'], 2, 'Endings become beginnings if you read from the back.'],
    ['How do you see in the code that a node is a leaf?', ['It has a flag for the end of a word', 'Its dictionary is empty', 'Its word is the longest one in the list'], 1, '`not node` is true for an empty dictionary. A flag alone says only that a word ends there.']],
  practice: [[3093, 'Longest Common Suffix Queries', 'longest-common-suffix-queries', 'Hard'], [1408, 'String Matching in an Array', 'string-matching-in-an-array', 'Easy'], [522, 'Longest Uncommon Subsequence II', 'longest-uncommon-subsequence-ii', 'Medium']],
},
{
  id: 'glue-end-to-front', emoji: '🪄', name: 'Glue the end to the front', group: 'Choose what you write',
  signal: 'A beginning and an ending at the same time', lc: [745, 'Prefix and Suffix Search', 'prefix-and-suffix-search', 'Hard'],
  idea: ['Find a word that starts with `a` **and** ends with `e`. A normal trie knows beginnings, and a reversed one knows endings. But finding a word that’s in both lists is slow. We want one trie and one walk.',
    'So write each word in a new way: **its ending, then a #, then the whole word**. For `ape` with the ending e, that’s `e#ape`. The question is glued in the same way: ending `e`, beginning `a`, so we look for `e#a`.',
    'That’s now a normal question about beginnings! Of course, you don’t know which ending people will ask for. So put in one version **for every ending**: `ape#ape`, `pe#ape` and `e#ape`. More to write, but every question is one short walk.'],
  edge: 'The letters of “ending # word”.', node: 'The index of the last word that came through.', why: 'A glued text starts with e#a exactly if its word ends with e and starts with a.', cost: 'O(length²) to put in one word, and O(length) per question. Fine, because words are at most 7 letters long.',
  problem: '`f(pref, suff)` returns the index of a word with this beginning and this ending, and the largest index if there are several. Here: `ape` (0) and `ace` (1).',
  trap: 'The order matters: **ending first**. With the beginning first, you’d need every beginning combined with every ending.',
  code: `class WordFilter:
    def __init__(self, words):
        self.root = {}
        for index, word in enumerate(words):
            for i in range(len(word)):
                self.add(word[i:] + '#' + word, index)¤glue

    def add(self, text, index):
        node = self.root
        for char in text:
            node = node.setdefault(char, {})
            node['at'] = index

    def f(self, pref, suff):
        node = self.root
        for char in suff + '#' + pref:¤ask
            if char not in node:¤none
                return -1¤none
            node = node[char]
        return node['at']¤found`, jump: 'Next call ⏭',
  run(add) {
    const W = ['ape', 'ace'], G = [], out = [];
    const view = (call, q = '', win) => `<p class="op">${call}</p><p class="lab">Every ending, glued to its word</p>` + grid(range(0, 5).map(r => range(0, 6).map(c => G[r]?.[0][c] ?? '')), (r, c) => { const t = G[r]?.[0]; if (!t?.[c]) return t ? 'none' : 'ghost slim'; let k = 0; while (k < q.length && t[k] === q[k]) k++; return `slim ${q && k === q.length ? c < k ? 'hit' : '' : q ? c < k ? 'a' : c === k ? 'bad' : 'dim' : t[c] === '#' ? 'nb' : ''}`; }, 40);
    const m = () => panel('📜', 'Answers', chips(out.map(([q, o]) => [q, o])));
    W.forEach((w, i) => range(0, 2).forEach(k => { G.push([w.slice(k) + '#' + w, i]); if (k === 0 || i === 0) add('glue', k ? `Now the ending **${w.slice(k)}**: that gives ${w.slice(k)}#${w}.` : `The word **${w}** has the index ${i}. The longest ending is the word itself: ${w}#${w}.`, view('WordFilter(["ape", "ace"])'), m(), { g: k === 0 }); }));
    add('glue', 'And the same for all the endings of **ace**. Now everything is in.', view('WordFilter(["ape", "ace"])'), m());
    const ask = (p, s) => { const q = s + '#' + p, h = G.filter(g => g[0].startsWith(q)), a = h.length ? h.at(-1)[1] : -1; add('ask', `Beginning **${p}** and ending **${s}**. Glue them together, with the ending first: **${q}**.`, view(`f("${p}", "${s}")`), m(), { g: 1 }); out.push([q, a]); add(a < 0 ? 'none' : 'found', a < 0 ? `No line starts with ${q}. We fall out of the trie, so it’s **−1**.` : h.length > 1 ? `Two lines start like this. The later word has written its index over the first one: **${a}**.` : `One line starts with ${q}. It’s the word with index **${a}**.`, view(`f("${p}", "${s}")`, q), m()); return a; };
    const r = [ask('a', 'e'), ask('ap', 'pe'), ask('c', 'e')];
    add('found', `The answers are **${r.map(num).join(', ')}**. Two conditions, but only one walk each time. 🎉`, view('Done') + facts({ Answers: r.map(num).join(', ') }), m(), { win: 1 });
    return r;
  }, expect: [1, 0, -1],
  quiz: [['What does the `#` do?', ['It marks the end of a word, like a flag', 'It makes the text longer, so that all have the same length', 'It keeps the ending and the beginning apart'], 2, 'Without it, `e` + `a` could also be found in the middle of a normal word like “ear”.'],
    ['How many texts do you put in for a word with 7 letters?', ['7', '14', '49'], 0, 'One for each ending. Together they have 7 × 8 + 28 letters.']],
  practice: [[3093, 'Longest Common Suffix Queries', 'longest-common-suffix-queries', 'Hard'], [2227, 'Encrypt and Decrypt Strings', 'encrypt-and-decrypt-strings', 'Hard'], [211, 'Design Add and Search Words Data Structure', 'design-add-and-search-words-data-structure', 'Medium']],
},
{
  id: 'two-letters-in-one', emoji: '👫', name: 'Two letters in one', group: 'Choose what you write',
  signal: 'Both the beginning and the end must match', lc: [3045, 'Count Prefix and Suffix Pairs II', 'count-prefix-and-suffix-pairs-ii', 'Hard'],
  idea: ['Is `ana` both the beginning **and** the end of `anana`? You could check the beginning in one trie and the end in another one. But both have to belong to the same word, and that’s hard to put together.',
    'Here’s the surprise: a trie doesn’t care what a “letter” is. So read the word **from both sides at once**, and make one letter out of two: the first with the last, the second with the second to last, and so on.',
    '`ana` becomes (a,a), (n,n), (a,a). And `anana` starts with exactly the same three pairs. So “beginning and end” has turned into a simple **prefix** again, and each node only counts the words that end there.'],
  edge: 'Pairs: one letter from the front, and one from the back.', node: 'How many words end here.', why: 'The first k pairs contain the first k letters and the last k letters.', cost: 'O(total number of letters).',
  problem: 'Count the pairs i < j in which word i is both the beginning and the end of word j. Here: `a, ban, ana, anana`.',
  trap: 'Ask first and count afterward. If you mark the end of the word **before** you walk, it finds itself.',
  code: `def countPrefixSuffixPairs(words):
    root, count = {}, 0¤init
    for word in words:
        node = root
        for pair in zip(word, reversed(word)):¤read
            node = node.setdefault(pair, {'#': 0})
            count += node['#']¤count
        node['#'] += 1¤end
    return count¤done`, jump: 'Next word ⏭',
  run(add) {
    const W = ['a', 'ban', 'ana', 'anana'], z = w => [...w].map((c, i) => c + w[w.length - 1 - i]), P = plant(W.map(z)), born = new Set([0]), ends = P.T.map(() => 0); let out = 0;
    const view = (w, i, on, hot) => row([...(w || '     ')].map(c => c), { label: 'The word, from both sides', max: 48, cls: k => i < 0 ? '' : k === i || k === w.length - 1 - i ? 'now' : '' }) + P.draw({ born, on, hot, H: 52, mark: k => ends[k] ? 'end' : '' }) + facts({ Pairs: out || '0' });
    const m = w => panel('👫', 'As pairs', chips(w ? z(w).map(p => [p]) : [], 'No word right now'));
    add('init', 'In this trie, a “letter” is a **pair**: one from the front, one from the back.', view('', -1, [0]), m());
    W.forEach((w, j) => {
      const p = P.path(z(w)); add('read', `**${w}** is read from both sides: ${z(w).map(x => `(${x[0]},${x[1]})`).join(' ')}.`, view(w, 0, [0]), m(w));
      for (let i = 1; i < p.length; i++) { born.add(p[i]); if (ends[p[i]]) { out += ends[p[i]]; add('count', `After ${s1(i, 'pair')}, we’re at the end of **${w.slice(0, i)}**. So it’s the beginning and the end of ${w}. One more!`, view(w, i - 1, p.slice(0, i + 1), 'hit'), m(w), { g: 1 }); } }
      ends[p.at(-1)]++; add('end', `Mark the end of **${w}** with a double ring.`, view(w, -1, p), m(w), { g: j === 1 });
    });
    add('done', `**${out}** pairs: a in ana, a in anana, and ana in anana. 🎉`, view('', -1, [0]), m(), { win: 1 });
    return out;
  }, expect: 3,
  quiz: [['Which pairs does the word `tent` have?', ['(t,e) (n,t)', '(t,t) (e,n) (n,e) (t,t)', '(t,n) (e,t)'], 1, 'As many pairs as letters. The first letter always meets the last one.'],
    ['Which condition becomes a prefix in the same way?', ['Same first letters **and** the same number of letters', 'The word has at least two equal letters', 'The words have the same letters in any order'], 0, 'For example with letters like (c, number of letters). Any condition you can check letter by letter can move into the letter.']],
  practice: [[3042, 'Count Prefix and Suffix Pairs I', 'count-prefix-and-suffix-pairs-i', 'Easy'], [1392, 'Longest Happy Prefix', 'longest-happy-prefix', 'Hard'], [2223, 'Sum of Scores of Built Strings', 'sum-of-scores-of-built-strings', 'Hard']],
},
{
  id: 'a-name-is-a-letter', emoji: '📁', name: 'A whole name is one letter', group: 'Choose what you write',
  signal: 'Paths, addresses or lists of names', lc: [1233, 'Remove Sub-Folders from the Filesystem', 'remove-sub-folders-from-the-filesystem', 'Medium'],
  idea: ['Is `/ab` inside of `/a`? As plain text, it looks like it, because it starts with the same letters. But it’s a different folder! The mistake is to compare **characters**, when the path really consists of **names**.',
    'So cut the path at the slashes, and use each name as one letter of the trie. The trie then looks exactly like the folders on your computer: one node for each folder.',
    'Now walk down from the root. As soon as you reach a folder from the list, write it down, and **don’t go any deeper**. Everything below it is a subfolder.'],
  edge: 'The names between the slashes.', node: 'The full path, if this folder is on the list.', why: 'A subfolder’s node is always below the node of its parent.', cost: 'O(total number of characters).',
  problem: 'Remove every folder that’s inside another folder from the list. Here: `/a/b, /c/d/e, /a, /ab, /c/d`.',
  trap: 'If you compare text instead, add the slash: `"/ab".startswith("/a" + "/")`. Forgetting it is the classic bug.',
  code: `def removeSubfolders(folder):
    root = {}
    for path in folder:
        node = root
        for name in path.split('/')[1:]:
            node = node.setdefault(name, {})¤add
        node['/'] = path¤add
    result = []
    def walk(node):
        if '/' in node:
            result.append(node['/'])¤found
            return¤found
        for child in node.values():¤walk
            walk(child)¤walk
    walk(root)
    return result¤done`, jump: 'Next folder ⏭',
  run(add) {
    const F = ['/a/b', '/c/d/e', '/a', '/ab', '/c/d'], cut = f => f.split('/').slice(1), P = plant(F.map(cut)), born = new Set([0]), ends = {}, out = [], gone = new Set();
    const view = (f, on, hot) => row(f ? cut(f) : ['–'], { label: f ? `The names in ${f}` : 'The names', max: 60, cls: () => f ? 'a' : 'ghost' }) + P.draw({ born, on, hot, mark: i => `${ends[i] ? 'end' : ''} ${gone.has(i) ? 'dim' : ''} ${ends[i] && out.includes(ends[i]) ? 'hit' : ''}` });
    const m = () => panel('📁', 'Folders to keep', chips(out.map(o => [o])));
    for (const f of F) { const p = P.path(cut(f)); p.forEach(i => born.add(i)); ends[p.at(-1)] = f; add('add', { '/a/b': 'Cut **/a/b** at the slashes: a, and then b. The double ring says that b is on the list.', '/c/d/e': '**/c/d/e** has three names.', '/a': '**/a** is already there, but only now it gets a ring.', '/ab': '**/ab** is one single name. So it’s next to a, and **not below it**.', '/c/d': '**/c/d** gets a ring in the middle of the path.' }[f], view(f, p), m(), { g: f === '/ab' }); }
    const below = i => P.T.forEach((t, j) => { if (t.p === i) { gone.add(j); below(j); } });
    const walk = (i, on) => { if (ends[i]) { out.push(ends[i]); below(i); add('found', `**${ends[i]}** is on the list. Keep it${P.leaf(i) ? '' : ', and don’t look below it'}.`, view(ends[i], on, 'hit'), m(), { g: 1 }); return; } add('walk', i ? `The folder ${P.T[i].v} isn’t on the list itself, so go on **below** it.` : 'Now walk down from the root, and look for the first ring on each path.', view('', on), m()); P.T.forEach((t, j) => { if (t.p === i) walk(j, [...on, j]); }); };
    walk(0, [0]); add('done', `**${out.length}** folders stay. The gray ones were never visited. 🎉`, view('', []) + facts({ Keep: out.join(', ') }), m(), { win: 1 });
    return out;
  }, expect: ['/a', '/c/d', '/ab'],
  quiz: [['What’s a good letter for a trie of **sentences**?', ['Single characters, because there are only a few', 'The number of characters in each word', 'Whole words'], 2, 'Then “the cat” isn’t a beginning of “the cattle”.'],
    ['Can you solve this without a trie?', ['Yes: sort, and compare with the last one you kept', 'Yes, if you only look at the length of the paths', 'No, folders always need a tree'], 0, 'After sorting, a folder comes right before its subfolders. But the comparison needs the slash!']],
  practice: [[71, 'Simplify Path', 'simplify-path', 'Medium'], [609, 'Find Duplicate File in System', 'find-duplicate-file-in-system', 'Medium'], [588, 'Design In-Memory File System', 'design-in-memory-file-system', 'Hard', 1], [1166, 'Design File System', 'design-file-system', 'Medium', 1]],
},
{
  id: 'write-down-the-shape', emoji: '🧬', name: 'Write down the shape', group: 'Choose what you write',
  signal: 'Are two parts of the trie the same?', lc: [1948, 'Delete Duplicate Folders in System', 'delete-duplicate-folders-in-system', 'Hard'],
  idea: ['Two folders with different names can have exactly the same content: the same subfolders, with the same content again. How do you find such twins? Comparing every folder with every other one is much too slow.',
    'Instead, give each node a **fingerprint**: a text that describes everything below it. You get it from the bottom up. A child b with an empty fingerprint gives `b()`, and a folder with this child has the fingerprint `b()`.',
    'Two nodes have the same content exactly if their texts are equal. So put them into a dictionary, `text → nodes`. Whenever a text has **two or more** nodes, all of them are twins.'],
  edge: 'The names of the folders.', node: 'The fingerprint of everything below it.', why: 'The brackets show where each child begins and ends, so different shapes can’t give the same text.', cost: 'O(size of all fingerprints). Usually small, but long for very deep trees.',
  problem: 'If folders have the same content, and it isn’t empty, delete all of them with everything inside. Return the paths that are left. Here: a, c and d, with `/a/b`, `/c/b` and `/d/a`.',
  trap: 'Sort the children first. If one folder has x and y, and the other one has y and x, they’re still **twins**.',
  code: `def deleteDuplicateFolder(paths):
    root = {}
    for path in paths:
        node = root
        for name in path:
            node = node.setdefault(name, {})¤add
    same_shape = defaultdict(list)
    def shape(node):
        if not node:¤leaf
            return ''¤leaf
        text = ''.join(f'{name}({shape(node[name])})'
                       for name in sorted(node))¤shape
        same_shape[text].append(node)¤shape
        return text
    shape(root)

    for twins in same_shape.values():
        if len(twins) > 1:
            for node in twins:¤gone
                node['#'] = {}¤gone
    result = []
    def keep(node, path):
        for name, child in node.items():
            if '#' in child:
                continue
            result.append(path + [name])¤keep
            keep(child, path + [name])
    keep(root, [])
    return result¤done`, jump: 'Next idea ⏭',
  run(add) {
    const F = ['a', 'c', 'd', 'ab', 'cb', 'da'], P = plant(F), born = new Set([0]), text = {}, bad = new Set(), out = []; let known = {};
    const view = (on, hot) => P.draw({ born, on, hot, mark: i => bad.has(i) ? 'off' : out.includes(i) ? 'hit' : '', sub: i => text[i] === undefined ? '' : text[i] || '–' });
    const m = () => panel('🧬', 'Fingerprint, and who has it', chips(Object.entries(known).map(([k, v]) => [k, v.join(' ')])));
    F.forEach(f => P.path(f).forEach(i => born.add(i))); add('add', 'The trie of all folders. Each circle is one of them.', view([0]), m());
    ['ab', 'cb', 'da'].forEach(f => text[P.id(f)] = ''); add('leaf', 'Start at the bottom. These three are empty, so their fingerprint is **empty**. Empty folders don’t count as twins.', view([]), m(), { g: 1 });
    for (const [f, t] of [['a', 'b()'], ['c', 'b()'], ['d', 'a()']]) { text[P.id(f)] = t; (known[t] ||= []).push('/' + f); add('shape', `Folder **${f}** has one child, ${t[0]}, with nothing inside. Its fingerprint is **${t}**.${f === 'c' ? ' We’ve seen that one!' : ''}`, view([0, P.id(f)]), m(), { g: f === 'c' }); }
    ['a', 'c', 'ab', 'cb'].forEach(f => bad.add(P.id(f))); add('gone', 'The text b() belongs to two folders. So **a and c are twins**, and both go, with everything inside.', view([]), m(), { g: 1 });
    ['d', 'da'].forEach(f => out.push(P.id(f))); const r = [['d'], ['d', 'a']]; add('keep', 'Walk through the rest, and collect the paths. The folder /d/a has the same **name** as /a, but nobody cares about names here.', view([]), m());
    add('done', `Only **/d** and **/d/a** are left. 🎉`, view([]) + facts({ Left: '/d, /d/a' }), m(), { win: 1 });
    return r;
  }, expect: [['d'], ['d', 'a']],
  quiz: [['Why does the fingerprint need the brackets?', ['Without them, “b inside a” and “b next to a” look the same', 'So that Python can read the text as a list later on', 'They make sure that the children are sorted'], 0, 'a(b()) is a folder in a folder, and a()b() are two next to each other.'],
    ['Are two folders twins if only their **names** are equal?', ['Yes, that’s the definition of a twin', 'No, only the content counts', 'Only if both of them are empty'], 1, 'A folder’s own name isn’t part of its fingerprint. It belongs to the parent’s text.']],
  practice: [[652, 'Find Duplicate Subtrees', 'find-duplicate-subtrees', 'Medium'], [572, 'Subtree of Another Tree', 'subtree-of-another-tree', 'Easy'], [609, 'Find Duplicate File in System', 'find-duplicate-file-in-system', 'Medium']],
},
// ------------------------------------------------------------------ clever walks
{
  id: 'carry-your-mistakes', emoji: '🎭', name: 'Carry your mistakes', group: 'Walk it cleverly',
  signal: 'Almost the same word, with k mistakes', lc: [676, 'Implement Magic Dictionary', 'implement-magic-dictionary', 'Medium'],
  idea: ['Is there a word in the list that differs from mine in **exactly one** letter? You could change each letter into 25 others and look all of them up. That works for one mistake. For two or three, it explodes.',
    'With a trie, you simply walk down more than one path. At every node, look at **all the children**. The right letter is free. A wrong letter costs one mistake. If you can’t pay anymore, that path is over.',
    'So the walk carries a small number: how many mistakes are left. Words with the same beginning are checked **together**, and a bad beginning ends a thousand words at once.'],
  edge: 'The letters of the words.', node: 'A flag if a word ends here.', why: 'Every word in the list is one path, and its mistakes are counted on the way.', cost: 'With one mistake, about 26 · length² steps at worst. With more mistakes, the walk gets wider.',
  problem: '`search` returns true if you can change exactly one letter of the text to get a word from the list. Here: the list `cat, car, dog`, and the texts `cat` and `cow`.',
  trap: '**Exactly** one mistake, not at most one. So at the end, `changes` must be 0. If the text itself is in the list, that alone doesn’t count.',
  code: `class MagicDictionary:
    def __init__(self):
        self.root = {}

    def buildDict(self, dictionary):
        for word in dictionary:
            node = self.root
            for letter in word:¤add
                node = node.setdefault(letter, {})¤add
            node['#'] = {}¤add

    def search(self, text):
        def walk(node, i, changes):
            if i == len(text):
                return changes == 0 and '#' in node¤end
            for letter, child in node.items():
                cost = int(letter != text[i])
                if letter == '#' or cost > changes:¤pay
                    continue¤pay
                if walk(child, i + 1, changes - cost):¤walk
                    return True
            return False¤none
        return walk(self.root, 0, 1)¤start`, jump: 'Next end ⏭',
  run(add) {
    const W = ['cat', 'car', 'dog'], P = plant(W), out = [], ends = new Set(W.map(P.id)); let bad = new Set(), left = {};
    const view = (q, i, on, hot) => read(q || '???', i, 'The text') + P.draw({ on, hot, mark: k => `${ends.has(k) ? 'end' : ''} ${bad.has(k) ? 'off' : ''}`, sub: k => left[k] === undefined ? '' : `${left[k]} left` });
    const m = () => panel('📜', 'Answers', chips(out.map(([q, r]) => [q, r ? 'yes' : 'no'])));
    add('add', 'The trie with **cat**, **car** and **dog**. Below each circle, we’ll note how many mistakes are left.', view('', -1, [0]), m());
    const search = q => {
      bad = new Set(); left = { 0: 1 }; add('start', `Is there a word with exactly one other letter than **${q}**? Start with **one** mistake to spend.`, view(q, 0, [0]), m());
      const walk = (n, i, l, on) => {
        if (i === 3) { const ok = l === 0; add('end', ok ? `The end of ${W.find(w => P.id(w) === n)}, and exactly one mistake was made. **Found**!` : `The end of ${W.find(w => P.id(w) === n)}, but there’s still a mistake left. The text is the **same word**, and that doesn’t count.`, view(q, 3, on, ok ? 'hit' : 'bad'), m(), { g: 1 }); if (!ok) bad.add(n); return ok; }
        for (const [k, t] of P.T.entries()) { if (t.p !== n) continue; const cost = +(t.v !== q[i]);
          if (cost > l) { bad.add(k); add('pay', `The ${t.v} isn’t ${an(q[i])}, and we have no mistake left. This path is **over**.`, view(q, i, on), m()); continue; }
          left[k] = l - cost; add('walk', cost ? `The ${t.v} isn’t ${an(q[i])}. That **costs** our one mistake.` : `The ${t.v} is right, and it’s free.`, view(q, i, [...on, k]), m()); if (walk(k, i + 1, l - cost, [...on, k])) return true; }
        return false;
      };
      const r = walk(0, 0, 1, [0]); out.push([q, r]); if (!r) add('none', `Every path is over. For **${q}**, the answer is no.`, view(q, -1, [0]), m(), { g: 1 }); return r;
    };
    const r = [search('cat'), search('cow')]; add('none', '**cat** has a neighbor, which is car. **cow** has none. 🎉', view('', -1, [0]) + facts({ Answers: 'yes, no' }), m(), { win: 1 });
    return r;
  }, expect: [true, false],
  quiz: [['A search pattern has dots, and a dot fits **any** letter. How do you change this walk?', ['A dot costs one mistake, like a wrong letter', 'At a dot, go into all the children for free', 'Put every word into the trie with dots as well'], 1, 'That’s Add and Search Words, one of the classics.'],
    ['When does the walk stop early for many words at once?', ['When a beginning has too many mistakes', 'When the list has been sorted before', 'When the text is longer than ten letters'], 0, 'All the words below that node share the beginning, so they share its mistakes.']],
  practice: [[211, 'Design Add and Search Words Data Structure', 'design-add-and-search-words-data-structure', 'Medium'], [2452, 'Words Within Two Edits of Dictionary', 'words-within-two-edits-of-dictionary', 'Medium'], [127, 'Word Ladder', 'word-ladder', 'Hard']],
},
{
  id: 'the-rest-is-a-mirror', emoji: '🪞', name: 'The rest is a mirror', group: 'Walk it cleverly',
  signal: 'Two words that form a palindrome together', lc: [336, 'Palindrome Pairs', 'palindrome-pairs', 'Hard'],
  idea: ['When is `abb` + `a` a palindrome? The outer letters must match: the beginning of the first word with the **end** of the second one. So put all words into a trie backward, and walk down with the first word, forward.',
    'If both are over at the same time, they’re mirror images: perfect. But usually one of them ends earlier, and then something is **left over** in the middle. That’s fine if the rest is a palindrome itself.',
    'So there are two cases. The second word ends first: check the rest of my word. My word ends first: I need all words below this node whose rest is a palindrome. So **prepare that list** while you build, in every node.'],
  edge: 'The letters, from the last one to the first.', node: 'Which word ends here, and which words have only a palindrome left.', why: 'The matching letters are mirrored on the outside, and the rest is a mirror in the middle.', cost: 'O(n · k²) for n words with k letters, and not O(n² · k).',
  problem: 'Find all pairs (i, j) so that word i + word j is a palindrome. Here: `a` (0), `abb` (1) and `bba` (2).',
  trap: 'A palindrome like `a` finds itself: `a` + `a`. So check that the two indexes are different.',
  code: `def palindromePairs(words):
    def is_palindrome(s):
        return s == s[::-1]
    root = {'rest': []}
    for index, word in enumerate(words):
        node, backward = root, word[::-1]
        for j, letter in enumerate(backward):
            if is_palindrome(backward[j:]):¤rest
                node['rest'].append(index)¤rest
            node = node.setdefault(letter, {'rest': []})¤add
        node['end'] = index¤add
    pairs = []
    for current, word in enumerate(words):
        node = root
        for j, letter in enumerate(word):
            if 'end' in node and is_palindrome(word[j:]):
                pairs.append([current, node['end']])¤mine
            if letter not in node:
                break
            node = node[letter]
        else:
            if node.get('end', current) != current:
                pairs.append([current, node['end']])¤both
            for index in node['rest']:¤theirs
                pairs.append([current, index])¤theirs
    return pairs¤done`, jump: 'Next pair ⏭',
  run(add) {
    const W = ['a', 'abb', 'bba'], back = w => [...w].reverse().join(''), P = plant(W.map(back)), born = new Set([0]), end = {}, rest = P.T.map(() => []), out = [], pal = s => s === back(s);
    const view = (w, i, on, hot, lab) => read(w || '???', i, lab || 'The word') + P.draw({ born, on, hot, mark: k => end[k] === undefined ? '' : 'end', sub: k => end[k] === undefined ? '' : W[end[k]] });
    const m = i => panel('🪞', 'Words with only a mirror left, at the yellow or green node', chips((i === undefined ? [] : rest[i]).map(k => [W[k]]), 'None')) + panel('📜', 'Pairs', chips(out.map(([a, b]) => [`${W[a]} + ${W[b]}`])));
    W.forEach((w, k) => { const b = back(w), p = P.path(b); p.forEach(i => born.add(i)); end[p.at(-1)] = k; [...b].forEach((c, j) => { if (pal(b.slice(j))) rest[p[j]].push(k); });
      add('add', { a: 'Put the words in **backward**. For the a, that changes nothing.', abb: '**abb** goes in as b, b, a. The name below a ring says which word ends there.', bba: '**bba** goes in as a, b, b.' }[w], view(b, 9, p, 'now', 'Backward'), m(), { g: w === 'bba' });
      if (w === 'bba') add('rest', 'Look at the node a: from here, **bba** has only “bb” left, and that’s a mirror. The node remembers it.', view(b, 1, p.slice(0, 2), 'now', 'Backward'), m(p[1])); });
    W.forEach((w, i) => {
      const on = [0]; let done = true; for (let j = 0; j < w.length; j++) { const n = on.at(-1); if (end[n] !== undefined && pal(w.slice(j))) { out.push([i, end[n]]); add('mine', `Walk with **${w}**. After ${w.slice(0, j)}, we’re at the end of **${W[end[n]]}**, and my rest “${w.slice(j)}” is a mirror. So **${w + W[end[n]]}** works.`, view(w, j - 1, on, 'hit'), m(n), { g: 1 }); } const q = P.path(w.slice(0, j + 1)); if (q.length < j + 2) { done = false; break; } on.push(q.at(-1)); }
      if (!done) return; const n = on.at(-1); if (end[n] !== undefined && end[n] !== i) { out.push([i, end[n]]); add('both', `**${w}** is used up, exactly where **${W[end[n]]}** ends. They’re mirror images: **${w + W[end[n]]}**.`, view(w, 9, on, 'hit'), m(n), { g: 1 }); }
      if (rest[n].length) { rest[n].forEach(k => out.push([i, k])); add('theirs', `Walk with **${w}**. It’s used up, and this node remembers **${rest[n].map(k => W[k]).join(', ')}**: only a mirror is left there. So **${w + W[rest[n][0]]}** works.`, view(w, 9, on, 'hit'), m(n), { g: 1 }); }
    });
    add('done', `**${out.length}** pairs, and no word was compared with all the others. 🎉`, view('', -1, []) + facts({ Pairs: out.length }), m(), { win: 1 });
    return out;
  }, expect: [[0, 2], [1, 0], [1, 2], [2, 1]],
  quiz: [['The empty word `""` is in the list. Which words does it go with?', ['With all of them', 'With none of them', 'With all palindromes'], 2, 'It adds nothing, so the other word must already be a mirror, in both orders.'],
    ['Why do the words go into the trie backward?', ['The end of the second word meets the beginning of the first', 'The trie has fewer nodes than with the words forward', 'Palindromes can only be read from the back'], 0, 'The very last letter must be equal to the very first one.']],
  practice: [[2131, 'Longest Palindrome by Concatenating Two Letter Words', 'longest-palindrome-by-concatenating-two-letter-words', 'Medium'], [5, 'Longest Palindromic Substring', 'longest-palindromic-substring', 'Medium'], [214, 'Shortest Palindrome', 'shortest-palindrome', 'Hard']],
},
{
  id: 'newest-letter-first', emoji: '📡', name: 'Newest letter first', group: 'Walk it cleverly',
  signal: 'Letters arrive one by one, forever', lc: [1032, 'Stream of Characters', 'stream-of-characters', 'Hard'],
  idea: ['Letters come in one at a time. After each one, you must say: did **some word just end** here? If you read forward, a word can start at any place, so you’d have to follow many beginnings at the same time.',
    'But all of these words have one thing in common: they end **now**, with the newest letter. So look at the stream from now into the past. The first letter is always clear: it’s the one that has just arrived.',
    'So put the words in backward, and walk down with the newest letter first, then the one before, and so on. If you meet a flag, a word has just ended. And you never need more letters than the **longest word** has.'],
  edge: 'The letters, from the last one to the first.', node: 'A flag if a word is complete.', why: 'Every word that ends now is a path that starts with the newest letter.', cost: 'O(length of the longest word) per letter.',
  problem: 'After each letter, return true if the last few letters form a word from the list. Here: the words `ten` and `an`, and the letters `t, e, n, i, n, a, n`.',
  trap: 'Don’t keep the whole stream. A `deque` with a `maxlen` throws old letters away by itself.',
  code: `class StreamChecker:
    def __init__(self, words):
        self.root = {}
        for word in words:
            node = self.root
            for recent in reversed(word):
                node = node.setdefault(recent, {})¤add
            node['#'] = True¤add
        longest = max(map(len, words))
        self.seen = deque(maxlen=longest)¤init

    def query(self, letter):
        self.seen.appendleft(letter)¤walk
        node = self.root
        for recent in self.seen:
            if recent not in node:¤off
                return False¤off
            node = node[recent]¤walk
            if '#' in node:¤hit
                return True¤hit
        return False¤end`, jump: 'Next answer ⏭',
  run(add) {
    const W = ['ten', 'an'], P = plant(W.map(w => [...w].reverse().join(''))), ends = new Set(W.map(w => P.id([...w].reverse().join('')))), S = 'teninan', out = []; let seen = '';
    const view = (k, on, hot, c = 'a') => row([...S].map((x, i) => i < out.length + (k >= 0) ? x : ''), { label: 'The stream', max: 48, cls: i => { const n = out.length; return k < 0 ? i < n ? '' : 'ghost' : i > n ? 'ghost' : i === n - k ? c === 'a' ? 'now' : c : i > n - k ? 'a' : i > n - 3 ? '' : 'dim'; } }) + P.draw({ on, hot, mark: i => ends.has(i) ? 'end' : '' });
    const m = () => panel('📜', 'Answers', chips(out.map(([c, r]) => [c, r ? 'yes' : 'no', r ? 'got' : ''])));
    add('add', 'The words are in the trie **backward**: n, e, t and n, a.', view(-1, [0]), m());
    add('init', 'The longest word has 3 letters, so we only keep the last **three** letters.', view(-1, [0]), m());
    for (const c of S) {
      seen = (c + seen).slice(0, 3); const on = [0]; let r = false, note = '', t = 'end', k = 0;
      for (; k < seen.length; k++) { const q = P.path(seen.slice(0, k + 1)); if (q.length < k + 2) { t = 'off'; note = k ? `Before it came ${an(seen[k])}, and there’s no path for that. No.` : `**${c}** arrives. No word ends with it, so it’s a quick no.`; break; } on.push(q.at(-1)); if (ends.has(on.at(-1))) { r = true; break; } }
      if (r) { add('walk', `**${c}** arrives. Go down to the n, and then look at the letter **before** it.`, view(0, on.slice(0, 2)), m()); add('hit', `Backward, we read ${[...seen.slice(0, k + 1)].join(', ')}, and there’s a **flag**. So “${[...seen.slice(0, k + 1)].reverse().join('')}” has just ended. Yes!`, view(k, on, 'hit'), m(), { g: 1 }); }
      else { if (k) add('walk', `**${c}** arrives. Go down to the n, and then look at the letter **before** it.`, view(0, on), m()); add(t, note, view(k, on, 'now', 'bad'), m(), { g: 1 }); }
      out.push([c, r]);
    }
    add('end', 'Seven letters, and two words have ended: **ten** and **an**. Each answer took three steps at most. 🎉', view(-1, [0]) + facts({ 'Words found': out.filter(o => o[1]).length }), m(), { win: 1 });
    return out.map(o => o[1]);
  }, expect: [false, false, true, false, false, false, true],
  quiz: [['The stream has a billion letters, and the longest word has 200. How many do you keep?', ['200', 'A billion', 'As many as there are words'], 0, 'Older letters can’t be part of a word that ends now.'],
    ['What goes wrong if you walk **forward** from the oldest letter you’ve kept?', ['Nothing, but it takes twice as long', 'You find only the words that start exactly there', 'The trie would have to be built again after each letter'], 1, 'A shorter word starts later. From the end, all words start at the same place.']],
  practice: [[820, 'Short Encoding of Words', 'short-encoding-of-words', 'Medium'], [1023, 'Camelcase Matching', 'camelcase-matching', 'Medium'], [3093, 'Longest Common Suffix Queries', 'longest-common-suffix-queries', 'Hard'], [616, 'Add Bold Tag in String', 'add-bold-tag-in-string', 'Medium', 1]],
},
{
  id: 'one-walk-all-words', emoji: '🧵', name: 'One walk, all words', group: 'Walk it cleverly',
  signal: 'Cut a string into words from a list', lc: [2707, 'Extra Characters in a String', 'extra-characters-in-a-string', 'Medium'],
  idea: ['You know this kind of DP: for each position, which words can start here? The usual way is to cut out every piece and look it up in a set. But cutting a piece of length k costs k steps, and most pieces **aren’t even the start of a word**.',
    'With a trie, you put your finger on position i and walk to the right. Each step costs O(1), and at each flag, you’ve found a word. **One walk finds all the words** that start at i.',
    'And the best part: as soon as there’s no path, you stop. No longer piece can be a word. For strings with thousands of letters, that’s often the difference between too slow and fast enough.'],
  edge: 'The letters of the words in the list.', node: 'A flag if a word ends here.', why: 'All words that start at i lie on the same path down.', cost: 'O(n · longest word), without cutting out any pieces.',
  problem: 'Cut words from the list out of the string. Letters that don’t belong to a word are extra. How few extra letters are possible? Here: `anteat` with `an, ant, tea, eat, at`.',
  trap: 'Don’t stop at the first flag. A longer word may be better: `an` leaves 1 letter over, and `ant` none.',
  code: `def minExtraChar(s, dictionary):
    root = {}
    for word in dictionary:
        node = root
        for letter in word:¤add
            node = node.setdefault(letter, {})¤add
        node['#'] = {}¤add
    n = len(s)
    extra = [0] * (n + 1)¤init
    for start in reversed(range(n)):
        extra[start] = 1 + extra[start + 1]¤skip
        node = root
        for end in range(start, n):
            if s[end] not in node:¤off
                break¤off
            node = node[s[end]]
            if '#' in node:
                word_ends = extra[end + 1]¤word
                extra[start] = min(extra[start], word_ends)¤word
    return extra[0]¤done`, jump: 'Next position ⏭',
  run(add) {
    const s = 'anteat', W = ['an', 'ant', 'tea', 'eat', 'at'], P = plant(W), ends = new Set(W.map(P.id)), ex = Array(7).fill(''); ex[6] = 0;
    const view = (i, j, on, hot) => row([...s, 'end'], { label: 'The string, and the best result from each place', max: 48, cls: k => k === j ? 'now' : k >= i && k < j && i >= 0 ? 'a' : '', names: ex.map(x => x === '' ? '&nbsp;' : `<b>${x}</b>`) }) + P.draw({ on, hot, mark: k => ends.has(k) ? 'end' : '' });
    add('add', 'The five words in a trie, with a double ring at each end.', view(-1, -1, [0]), '');
    add('init', 'We go from **right to left**. After the last letter, there’s nothing left over, so that’s a 0.', view(-1, 6, [0]), '');
    for (let i = 5; i >= 0; i--) {
      ex[i] = 1 + ex[i + 1]; add('skip', `Position ${i}, the ${s[i]}. If we leave it over, that’s ${ex[i + 1]} + 1 = **${ex[i]}**. Can a word do better?`, view(i, i, [0]), '', { g: 1 });
      const on = [0]; let j = i, found = 0; for (; j < 6; j++) { const q = P.path(s.slice(i, j + 1)); if (q.length < j - i + 2) break; on.push(q.at(-1)); if (ends.has(on.at(-1))) { found = 1; const b = ex[j + 1], w = s.slice(i, j + 1), better = b < ex[i]; ex[i] = Math.min(ex[i], b); add('word', `A flag: **${w}**. After it, ${b} would be left over. ${better ? `Better, so write down **${b}**.` : `That’s not better than ${ex[i]}.`}`, view(i, j, on, 'hit'), ''); } }
      if (!found) add('off', j < 6 ? j === i ? `There’s no path for the ${s[j]} at the root. No word starts at this place.` : `From here, the path ends at the ${s[j]} without a flag. No word starts at this place.` : 'The string is over, and there was no flag. No word starts at this place.', view(i, Math.min(j, 6), on), '');
    }
    add('done', `**ant + eat**, and ${ex[0]} letters are left over. 🎉`, view(-1, -1, [0]) + facts({ 'Extra letters': ex[0] }), '', { win: 1 });
    return ex[0];
  }, expect: 0,
  quiz: [['The word list has 50 words, and none of them starts with x. What happens at an x?', ['The walk is over immediately', 'All 50 words are compared with the string', 'The x is added to the trie'], 0, 'There’s no path for x at the root. With a set, you’d cut out and look up many pieces.'],
    ['Why does the loop run from right to left?', ['A trie can only be read from right to left', 'So that the longest words are found first', 'So the result after a word is already known'], 2, '`extra[end + 1]` belongs to a place further right. You could also go forward, and push the results ahead.']],
  practice: [[139, 'Word Break', 'word-break', 'Medium'], [472, 'Concatenated Words', 'concatenated-words', 'Hard'], [3291, 'Minimum Number of Valid Strings to Form Target I', 'minimum-number-of-valid-strings-to-form-target-i', 'Medium'], [2977, 'Minimum Cost to Convert String II', 'minimum-cost-to-convert-string-ii', 'Hard']],
},
{
  id: 'saw-off-the-branch', emoji: '🪚', name: 'Saw off the empty branch', group: 'Walk it cleverly',
  signal: 'Look for many words in a grid', lc: [212, 'Word Search II', 'word-search-ii', 'Hard'],
  idea: ['You know the classic: put all words into a trie, and walk through the grid and the trie **at the same time**. If there’s no node for the next letter, turn around. That’s correct, and still it can be too slow.',
    'Why? Once you’ve found a word, its path is still there. So you walk down the same path again and again, from every other corner of the grid, and find **nothing new**.',
    'So clean up! When you find a word, take its flag away. And if a node has **no children and no flag** anymore, saw it off. The trie gets smaller and smaller, and when it’s empty, the rest of the search costs nothing.'],
  edge: 'The letters of the words.', node: 'The whole word where it ends, until we find it.', why: 'A branch without any flag can’t give a new word.', cost: 'O(cells · 3^length) in theory. With the saw, usually a small part of that.',
  problem: 'Which of the words can you find in the grid? Go up, down, left or right, and use no cell twice in one word. Here: `cat, cars, rat, sea` in a 2 × 3 grid.',
  trap: 'Saw **after** the four neighbors, on the way back. Before that, you’re still standing on the branch!',
  code: `def findWords(board, words):
    root, found = {}, []
    for word in words:
        node = root
        for letter in word:¤add
            node = node.setdefault(letter, {})¤add
        node['#'] = word¤add
    rows, cols = len(board), len(board[0])
    def walk(row, col, node):
        inside = 0 <= row < rows and 0 <= col < cols
        if not inside or board[row][col] not in node:¤off
            return¤off
        letter = board[row][col]
        child = node[letter]¤step
        if '#' in child:¤found
            found.append(child.pop('#'))¤found
        board[row][col] = '.'
        walk(row + 1, col, child)
        walk(row - 1, col, child)
        walk(row, col + 1, child)
        walk(row, col - 1, child)
        board[row][col] = letter
        if not child:¤saw
            del node[letter]¤saw

    for row in range(rows):
        for col in range(cols):
            walk(row, col, root)
    return found¤done`, jump: 'Next word ⏭',
  run(add) {
    const B = ['cat', 'ors'].map(r => [...r]), W = ['cat', 'cars', 'rat', 'sea'], P = plant(W), flag = {}, gone = new Set(), out = []; W.forEach(w => flag[P.id(w)] = w); let path = [], cut = [];
    const kids = i => P.T.map((t, j) => j).filter(j => P.T[j].p === i && !gone.has(j));
    const view = (on, hot) => grid(B, (r, c) => { const k = path.indexOf(r * 3 + c); return k < 0 ? '' : k === path.length - 1 ? hot || 'now' : 'a'; }) + P.draw({ on, hot, H: 52, mark: i => gone.has(i) ? 'off' : flag[i] ? 'end' : '' });
    const m = () => panel('📜', 'Found', chips(out.map(o => [o])));
    add('add', 'The grid, and the four words in a trie. The whole word hangs where it ends: that’s its flag.', view([0]), m());
    const say = () => { if (!cut.length) return; const v = cut.map(i => P.T[i].v); add('saw', `${cut.length > 1 ? `The nodes ${list(v.map(x => `**${x}**`))} have` : `The **${v[0]}** has`} no children and no flag anymore. **Saw** ${cut.length > 1 ? 'them' : 'it'} off.`, view([0]), m(), { g: 0 }); cut = []; };
    const walk = (r, c, n, on) => {
      if (!B[r]?.[c] || path.includes(r * 3 + c)) return; const k = kids(n).find(j => P.T[j].v === B[r][c]); if (k === undefined) return;
      say(); path.push(r * 3 + c); const p = [...on, k];
      if (flag[k]) { out.push(flag[k]); const w = flag[k]; delete flag[k]; add('found', `The ${B[r][c]}, and there’s a flag: **${w}**! Write it down, and take the flag away.`, view(p, 'hit'), m(), { g: 1 }); } else add('step', `${path.length === 1 ? `Start at the **${B[r][c]}**` : `Go to the **${B[r][c]}**`}, in the grid and in the trie.`, view(p), m());
      for (const [y, x] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) walk(r + y, c + x, k, p);
      path.pop(); if (!kids(k).length && !flag[k]) { gone.add(k); cut.push(k); }
    };
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { walk(r, c, 0, [0]); say(); }
    add('off', 'From the s, there’s no e next to it. So **sea** isn’t in the grid.', view([0]), m());
    add('done', `Found: **${out.join(', ')}**. Most of the trie is gone, so the last cells were very fast. 🎉`, view([0]) + facts({ Words: out.length }), m(), { win: 1 });
    return out;
  }, expect: ['cars', 'cat', 'rat'],
  quiz: [['What else does it help to take the flag away?', ['The grid can’t be changed by mistake', 'No word is written down twice', 'Words are found in alphabetical order'], 1, 'So you don’t need a set for the results.'],
    ['All words are found after the first few cells. What happens in the rest of the grid?', ['The search looks for all words again', 'The program stops with an error, as the trie is empty', 'Each cell is over after one look'], 2, 'The root is empty, so there’s no path for any letter.']],
  practice: [[79, 'Word Search', 'word-search', 'Medium'], [126, 'Word Ladder II', 'word-ladder-ii', 'Hard'], [425, 'Word Squares', 'word-squares', 'Hard', 1], [211, 'Design Add and Search Words Data Structure', 'design-add-and-search-words-data-structure', 'Medium']],
},
// ------------------------------------------------------------------ bits
{
  id: 'opposites-attract', emoji: '🧲', name: 'Opposites attract', group: 'Words made of bits',
  signal: 'The largest XOR of two numbers', lc: [421, 'Maximum XOR of Two Numbers in an Array', 'maximum-xor-of-two-numbers-in-an-array', 'Medium'],
  idea: ['A number is a word, too: a word made of **0 and 1**. Write all numbers with the same length, and put them into a trie, with the most important bit first. Every node has two children at most.',
    'XOR gives a 1 wherever two bits are **different**. So who’s the best partner for my number? Somebody who’s the opposite of me, in as many places as possible, and the front places matter most.',
    'So walk down with your number, and always try to go **the other way**. Do you have a 0? Go to the 1. If there’s no such child, you have to go along, and get a 0 there. You never regret it: one early bit is worth more than **all the later ones** together.'],
  edge: 'The bits, from the most important one to the last.', node: 'Nothing. It’s enough that it exists.', why: '8 is more than 4 + 2 + 1. So the first bit always decides.', cost: 'O(n · bits), and that’s at most 31 steps per number.',
  problem: 'What’s the largest `a ^ b` of two numbers in the array? Here: `[2, 3, 9, 11]`.',
  trap: 'All numbers need the **same number of bits**. So write zeros in front: 2 is 0010, and not 10.',
  code: `def findMaximumXOR(nums):
    bits = max(nums).bit_length()¤init
    root = {}
    for num in nums:
        node = root
        for place in reversed(range(bits)):
            node = node.setdefault(num >> place & 1, {})¤add
    best = 0
    for num in nums:
        node, xor = root, 0
        for place in reversed(range(bits)):
            want = 1 - (num >> place & 1)
            if want in node:¤yes
                xor += 1 << place¤yes
            else:¤no
                want = 1 - want¤no
            node = node[want]
        best = max(best, xor)¤best
    return best¤done`, jump: 'Next number ⏭',
  run(add) {
    const N = [2, 3, 9, 11], bin = x => x.toString(2).padStart(4, '0'), P = plant(N.map(bin)), names = Object.fromEntries(N.map(x => [P.id(bin(x)), x])); let best = 0, pair;
    const view = (x, i, on, got, hot) => read(x === undefined ? '????' : bin(x), i, x === undefined ? 'The number' : `${x} in bits`) + P.draw({ on, hot, H: 56, sub: k => names[k] ?? '' }) + facts({ XOR: got === undefined ? '–' : got.padEnd(4, '_'), Best: best || '0' });
    add('init', 'The largest number is 11, so four bits are enough.', view(undefined, -1, [0]), '');
    add('add', 'All four numbers as words made of 0 and 1. Below each end, you see the number.', view(undefined, -1, [0]), '');
    N.forEach((x, n) => {
      const on = [0], b = bin(x); let got = '';
      for (let i = 0; i < 4; i++) { const w = b[i] === '0' ? '1' : '0', k = P.T.findIndex((t, j) => t.p === on.at(-1) && t.v === w), ok = k > 0, go = ok ? k : P.T.findIndex(t => t.p === on.at(-1)); on.push(go); got += ok ? 1 : 0; if (!n) add(ok ? 'yes' : 'no', ok ? `The bit is ${b[i]}, so we want a **${w}**. It’s there! That’s worth ${8 >> i}.` : `The bit is ${b[i]}, so we want a ${w}. But there’s only a **${P.T[go].v}**, so we have to go along. That’s worth 0.`, view(x, i, [...on], got), ''); }
      const v = parseInt(got, 2), y = names[on.at(-1)], rec = v > best; if (rec) { best = v; pair = [x, y]; } add('best', n ? `The best partner of **${x}** is ${y}: ${x} ^ ${y} = ${v}. ${rec ? 'A new best!' : `Not better than ${best}.`}` : `We’ve arrived at the **${y}**, the best partner for 2. And 2 ^ ${y} = **${v}**.`, view(x, 9, on, got, 'hit'), '', { g: 1 });
    });
    add('done', `The largest XOR is **${best}**, from ${pair.join(' and ')}. 🎉`, view(undefined, -1, []).replace(/<span>XOR.*?<\/span>/, ''), '', { win: 1 });
    return best;
  }, expect: 11,
  quiz: [['You look for the **smallest** XOR with x. Which way do you go?', ['Always to the child with the 0', 'With your own bit, if you can', 'To the other bit first, and back at the end'], 1, 'Equal bits give 0. So the best partner is as similar as possible.'],
    ['Why may you be greedy here?', ['Because a trie is always sorted', 'Because there are only two children', 'Because one bit beats all the bits behind it'], 2, '2^b is larger than 2^(b−1) + … + 1. So an early 1 is never a mistake.']],
  practice: [[2932, 'Maximum Strong Pair XOR I', 'maximum-strong-pair-xor-i', 'Easy'], [2935, 'Maximum Strong Pair XOR II', 'maximum-strong-pair-xor-ii', 'Hard'], [1310, 'XOR Queries of a Subarray', 'xor-queries-of-a-subarray', 'Medium']],
},
{
  id: 'answer-in-another-order', emoji: '⏳', name: 'Answer in another order', group: 'Words made of bits',
  signal: 'Each question allows only some numbers', lc: [1707, 'Maximum XOR With an Element From Array', 'maximum-xor-with-an-element-from-array', 'Hard'],
  idea: ['Every question has its own limit: “the best XOR with 5, but only with numbers **up to 2**”. A new trie for each question would be far too slow. And with everything in one trie, you’d walk into numbers that aren’t allowed.',
    'But who says that you have to answer the questions **in the order** in which they come? You know all of them from the beginning! So sort them by their limit, the smallest first.',
    'Now the trie only has to **grow**. Before each question, put in the numbers up to its limit. Then everything in the trie is allowed, and the walk is the normal one. At the end, write each answer in its old place.'],
  edge: 'The bits, from the most important one to the last.', node: 'Nothing. But the trie holds only the allowed numbers.', why: 'A number that’s allowed for a small limit is also allowed for every larger one.', cost: 'O((n + q) · 30) plus the sorting.',
  problem: 'For each question `(x, limit)`, find the largest XOR of x with a number that isn’t above the limit, or −1. Here: the numbers `6, 1, 4, 3` and the questions `(5, 2), (5, 7), (1, 0)`.',
  trap: 'Keep the **old position** of each question. After sorting, you’d no longer know where its answer belongs.',
  code: `def maximizeXor(nums, queries):
    BITS, root = 30, {}
    def add(num):
        node = root
        for place in reversed(range(BITS)):
            node = node.setdefault(num >> place & 1, {})¤add
    def best(num):
        node, xor = root, 0
        for place in reversed(range(BITS)):
            want = 1 - (num >> place & 1)
            if want in node:
                xor += 1 << place
            else:
                want = 1 - want
            node = node[want]
        return xor

    nums.sort()¤sort
    order = sorted(range(len(queries)),
                   key=lambda i: queries[i][1])¤sort
    answer, added = [-1] * len(queries), 0
    for i in order:
        num, limit = queries[i]
        while added < len(nums) and nums[added] <= limit:
            add(nums[added])¤add
            added += 1
        if added:¤ask
            answer[i] = best(num)¤ask
        else:¤none
            answer[i] = -1¤none
    return answer¤done`, jump: 'Next question ⏭',
  run(add) {
    const N = [1, 3, 4, 6], Q = [[5, 2], [5, 7], [1, 0]], O = [2, 0, 1], bin = x => x.toString(2).padStart(3, '0'), P = plant(N.map(bin)), born = new Set([0]), names = Object.fromEntries(N.map(x => [P.id(bin(x)), x])), out = ['', '', '']; let k = 0;
    const view = (q, on, hot) => row(Q.map(([x, l]) => `${x}, ≤${l}`), { label: 'The questions', max: 84, cls: i => i === q ? 'now' : out[i] !== '' ? 'a' : '', names: out.map(o => o === '' ? '&nbsp;' : `<b>${num(o)}</b>`) }) + P.draw({ born, on, hot, sub: i => names[i] ?? '' });
    const m = () => panel('⏳', 'Numbers that are still waiting', chips(N.slice(k).map(x => [x]), 'None'));
    add('sort', 'Sort the numbers: 1, 3, 4, 6. And answer the questions by their limit: first **≤0**, then **≤2**, then **≤7**.', view(-1, [0]), m());
    for (const i of O) {
      const [x, l] = Q[i], neu = []; while (k < 4 && N[k] <= l) { P.path(bin(N[k])).forEach(j => born.add(j)); neu.push(N[k++]); }
      if (neu.length) add('add', `The limit is ${l}, so ${neu.length > 1 ? `**${list(neu)}** may` : `the **${neu[0]}** may`} come in.`, view(i, neu.length > 1 ? [0] : P.path(bin(neu[0]))), m());
      if (!k) { out[i] = -1; add('none', `The limit is ${l}, and no number is that small. The trie is empty, so it’s **−1**.`, view(i, [0]), m(), { g: 1 }); continue; }
      let on = [0], got = 0; for (let b = 0; b < 3; b++) { const w = bin(x)[b] === '0' ? '1' : '0', c = P.T.map((t, j) => j).filter(j => P.T[j].p === on.at(-1) && born.has(j)), h = c.find(j => P.T[j].v === w); if (h !== undefined) got += 4 >> b; on.push(h ?? c[0]); }
      out[i] = got; add('ask', `${x} is ${bin(x)}. Go the other way wherever you can, and you get to **${names[on.at(-1)]}**: ${x} ^ ${names[on.at(-1)]} = **${got}**.`, view(i, on, 'hit'), m(), { g: 1 });
    }
    add('done', `In the old order, the answers are **${out.map(num).join(', ')}**. One trie was enough for all of them. 🎉`, view(-1, [0]) + facts({ Answers: out.map(num).join(', ') }), m(), { win: 1 });
    return out;
  }, expect: [4, 6, -1],
  quiz: [['When can you **not** change the order of the questions?', ['When the next question depends on the last answer', 'When two of the questions have the same limit', 'When there are more questions than numbers'], 0, 'Then you must answer “online”. Here you could store the smallest number at each node, and look at that before you go down.'],
    ['For which questions is this trick made?', ['For the sum of all numbers in an array', 'For questions with a limit that only lets more in', 'For questions about the longest word'], 1, 'Up to a limit, up to a day, up to a weight: sort by it, and only add.']],
  practice: [[1697, 'Checking Existence of Edge Length Limited Paths', 'checking-existence-of-edge-length-limited-paths', 'Hard'], [1851, 'Minimum Interval to Include Each Query', 'minimum-interval-to-include-each-query', 'Hard'], [2503, 'Maximum Number of Points From Grid Queries', 'maximum-number-of-points-from-grid-queries', 'Hard']],
},
{
  id: 'take-the-whole-side', emoji: '🧮', name: 'Take the whole side', group: 'Words made of bits',
  signal: 'Count the pairs with an XOR in a range', lc: [1803, 'Count Pairs With XOR in a Range', 'count-pairs-with-xor-in-a-range', 'Hard'],
  idea: ['Counting is different from finding the best. You can’t visit every partner. But if each node knows **how many numbers** are below it, you can take a whole side at once, without going in.',
    'Two ideas make it work. First: “from low to high” is “**below high + 1**, minus below low”. So you only need one function, `below(limit)`: how many pairs have an XOR smaller than the limit?',
    'Second: walk down with x and look at the bits of the limit. Is the limit’s bit a **1**? Then all partners with an XOR bit of 0 are surely smaller: take that whole side, and go on in the other one. Is it a **0**? Then you must follow the 0, and there’s nothing to take yet.'],
  edge: 'The bits, from the most important one to the last.', node: 'How many numbers are below it.', why: 'At the first bit where XOR and limit are different, it’s decided who is smaller.', cost: 'O(n · 15) for each limit, instead of O(n²).',
  problem: 'Count the pairs with `low <= a ^ b <= high`. Here: `[1, 4, 2, 7]`, with low = 4 and high = 6.',
  trap: '`below` means **smaller than**, not “at most”. That’s why the upper end needs `high + 1`.',
  code: `def countPairs(nums, low, high):
    BITS = 15
    def below(limit):  # pairs with XOR < limit
        root, count = {'#': 0}, 0
        for num in nums:
            node = root
            for place in reversed(range(BITS)):
                bit = num >> place & 1
                if limit >> place & 1:
                    if bit in node:¤take
                        count += node[bit]['#']¤take
                    bit = 1 - bit¤take
                if bit not in node:¤off
                    break¤off
                node = node[bit]¤along
            node = root
            for place in reversed(range(BITS)):
                bit = num >> place & 1
                node = node.setdefault(bit, {'#': 0})
                node['#'] += 1¤add
        return count
    return below(high + 1) - below(low)¤done`, jump: 'Next number ⏭',
  run(add) {
    const N = [1, 4, 2, 7], bin = x => x.toString(2).padStart(3, '0'), P = plant(N.map(bin)), names = Object.fromEntries(N.map(x => [P.id(bin(x)), x])); let born, cnt, out, took, limit;
    const kid = (n, v) => P.T.findIndex((t, j) => j && t.p === n && t.v === String(v) && born.has(j)), below = i => [i, ...P.T.flatMap((t, j) => t.p === i ? below(j) : [])];
    const view = (x, i, on, hot) => read(x === undefined ? '???' : bin(x), i, x === undefined ? 'The number' : `${x} in bits`) + read(limit ? bin(limit) : '???', i, limit ? `The limit ${limit} in bits` : 'The limit') + P.draw({ born, on, hot, mark: k => took.has(k) ? 'hit' : '', sub: k => names[k] !== undefined && born.has(k) ? names[k] : k && born.has(k) ? `${cnt[k]} here` : '' }) + facts({ 'Pairs below the limit': out || '0' });
    const reset = l => { limit = l; born = new Set([0]); cnt = P.T.map(() => 0); out = 0; took = new Set(); };
    const plantOne = x => P.path(bin(x)).forEach(i => { born.add(i); cnt[i]++; });
    const ask = (x, loud) => { took = new Set(); let n = 0; const on = [0]; for (let b = 0; b < 3; b++) { let v = +bin(x)[b]; const L = +bin(limit)[b]; if (L) { const k = kid(n, v); if (k > 0) { out += cnt[k]; below(k).forEach(j => took.add(j)); } if (loud) add('take', `The limit has a **1** here. ${k > 0 ? `Partners with the same bit, ${v}, get a 0 in the XOR, so they’re all below the limit. Take the whole side: **+${cnt[k]}**.` : `But nobody has the same bit, ${v}, so there’s nothing to take.`}`, view(x, b, on), '', { g: 1 }); v = 1 - v; } n = kid(n, v); if (n < 0) { if (loud) add('off', `Then go on with the other side. But there’s **nobody** there, so ${x} is done.`, view(x, b, on), ''); break; } on.push(n); if (loud) add('along', L ? `The others have a ${v} here, and it isn’t decided yet. So go on there.` : `The limit has a **0** here. So the XOR needs a 0, too: follow the ${v}.`, view(x, b, on), ''); } };
    const run = l => { reset(l); for (const x of N) { ask(x); plantOne(x); } return out; };
    reset(7); add('done', 'From 4 to 6 means: below **7**, minus below **4**. So we count twice.', view(undefined, -1, [0]), '');
    for (const x of N.slice(0, 3)) { ask(x); plantOne(x); } took = new Set(); add('add', `First the limit **7**. The numbers 1, 4 and 2 are already in the trie. Between them, we’ve found ${out} pairs. Each node says how many numbers are below it.`, view(undefined, -1, [0]), '', { g: 1 });
    ask(7, 1); const a = out; plantOne(7); took = new Set(); add('add', `So **${a}** pairs are below 7. In fact, that’s all of them. Put the 7 in, too.`, view(7, 9, P.path('111')), '');
    const b = run(4); took = new Set(); add('done', `And the same with the limit **4**. That gives **${b}** pairs: 1 ^ 2 = 3 and 4 ^ 7 = 3.`, view(undefined, -1, [0]), '', { g: 1 });
    add('done', `${a} − ${b} = **${a - b}** pairs have an XOR from 4 to 6. 🎉`, view(undefined, -1, [0]).replace(/<div class="facts">.*?<\/div>/, facts({ Pairs: a - b })), '', { win: 1 });
    return a - b;
  }, expect: 4,
  quiz: [['The limit has a 1 at this bit, and x has a 0. Which side do you take completely?', ['The side with the 1', 'Both of the sides', 'The side with the 0'], 2, 'Equal bits give 0, and that’s smaller than the limit’s 1. On the other side, it’s still open.'],
    ['How do you count the pairs with an XOR of **at least** 10?', ['All pairs minus `below(10)`', '`below(10)` minus `below(9)`', '`below(11)`, and nothing else'], 0, 'Everything that isn’t below 10 is at least 10.']],
  practice: [[1442, 'Count Triplets That Can Form Two Arrays of Equal XOR', 'count-triplets-that-can-form-two-arrays-of-equal-xor', 'Medium'], [2564, 'Substring XOR Queries', 'substring-xor-queries', 'Medium'], [327, 'Count of Range Sum', 'count-of-range-sum', 'Hard']],
},
{
  id: 'come-in-go-out', emoji: '👪', name: 'Come in, go out', group: 'Words made of bits',
  signal: 'Only the ancestors in a tree are allowed', lc: [1938, 'Maximum Genetic Difference Query', 'maximum-genetic-difference-query', 'Hard'],
  idea: ['The question is about a family tree: find the best XOR with **one of your ancestors**. The people who are allowed are different for everyone. Do you need one trie per person? No, that’s far too much memory.',
    'Walk through the family tree with a DFS. When you’re at a person, who’s on the path from the root to you? **Exactly the ancestors**! So keep one single trie: whoever you enter comes in, and whoever you leave goes out.',
    'To take a number out, don’t delete any nodes. Each node has a **count**: +1 on the way in, −1 on the way out. A node with the count 0 is treated as if it weren’t there.'],
  edge: 'The bits, from the most important one to the last.', node: 'How many numbers are here right now.', why: 'The DFS leaves every person in the opposite order, so the trie always holds the current path.', cost: 'O((n + q) · 18), with one trie for everybody.',
  problem: 'Each person has their index as a value. For each question `(person, x)`, find the largest XOR of x with the person or one of their ancestors. Here: 0 is the parent of 1, and 1 is the parent of 2 and 3.',
  trap: 'Up to 100,000 people can stand in one line. That’s too deep for Python’s recursion, so use your **own stack**, with `~node` as the sign for “leave”.',
  code: `def maxGeneticDifference(parents, queries):
    BITS, root = 18, {'#': 0}
    def change(value, by):
        spot = root
        for place in reversed(range(BITS)):
            bit = value >> place & 1
            spot = spot.setdefault(bit, {'#': 0})
            spot['#'] += by
    def best(value):
        spot, xor = root, 0
        for place in reversed(range(BITS)):
            want = 1 - (value >> place & 1)
            if want in spot and spot[want]['#']:
                xor += 1 << place
            else:
                want = 1 - want
            spot = spot[want]
        return xor

    children = defaultdict(list)
    questions = defaultdict(list)
    for i, parent in enumerate(parents):
        children[parent].append(i)
    for i, (node, value) in enumerate(queries):
        questions[node].append((i, value))
    answer, stack = [0] * len(queries), children[-1][:]¤init
    while stack:
        node = stack.pop()
        if node < 0:
            change(~node, -1)¤leave
            continue
        change(node, 1)¤enter
        for i, value in questions[node]:¤ask
            answer[i] = best(value)¤ask
        stack.append(~node)¤enter
        stack += children[node]¤enter
    return answer¤done`, jump: 'Next answer ⏭',
  run(add) {
    const par = [-1, 0, 1, 1], Q = [[0, 2], [3, 2], [2, 5]], bin = x => x.toString(2).padStart(3, '0'), P = plant([0, 1, 2, 3].map(bin)), born = new Set([0]), n = P.T.map(() => 0), out = ['', '', ''], names = Object.fromEntries([0, 1, 2, 3].map(x => [P.id(bin(x)), x]));
    const F = [{ v: 0, p: -1, d: 0, x: .5 }, { v: 1, p: 0, d: 1, x: .5 }, { v: 2, p: 1, d: 2, x: 0 }, { v: 3, p: 1, d: 2, x: 1 }]; let inn = [];
    const view = (on, hot) => `<p class="lab">The family</p>` + tree(F, { w: 2, H: 50, cls: i => inn.includes(i) ? i === inn.at(-1) ? 'now' : 'a' : '' }) + P.draw({ lab: 'The trie, with bits', born, on, hot, H: 62, mark: i => i && !n[i] ? 'off' : '', sub: i => names[i] ?? '' });
    const m = () => panel('📜', 'Answers', chips(Q.map(([w, x], i) => [`person ${w}, x = ${x}`, out[i]]).filter(o => o[1] !== '')));
    const best = x => { const on = [0]; let got = 0; for (let b = 0; b < 3; b++) { const w = bin(x)[b] === '0' ? '1' : '0', c = P.T.map((t, j) => j).filter(j => j && P.T[j].p === on.at(-1) && n[j]), h = c.find(j => P.T[j].v === w); if (h !== undefined) got += 4 >> b; on.push(h ?? c[0]); } return [got, on]; };
    add('init', 'Above is the family, below is one single trie, still empty. We start at the root, person 0.', view([0]), m());
    const stack = [0]; while (stack.length) {
      const w = stack.pop(); if (w < 0) { const x = ~w; P.path(bin(x)).forEach(i => n[i]--); inn.pop(); if (x > 1) add('leave', `We leave person **${x}**, so the ${x} goes **out**. The red nodes have the count 0.`, view(P.path(bin(x)).filter(i => !i || n[i])), m(), { g: 0 }); else if (!x) add('leave', 'On the way back, 1 and 0 leave, too. The trie is empty again.', view([0]), m()); continue; }
      const p = P.path(bin(w)); p.forEach(i => { born.add(i); n[i]++; }); inn.push(w); add('enter', `Enter person **${w}**. The ${w} comes **in**, as ${bin(w)}.${w === 1 ? ' The stack also gets ~1, which is −2: the sign to **leave** person 1 later.' : ''}${w === 2 ? ' The 3 isn’t an ancestor, and it’s already gone.' : ''}`, view(p), m());
      Q.forEach(([a, x], i) => { if (a !== w) return; const [g, on] = best(x); out[i] = g; add('ask', `A question here: x = **${x}**, or ${bin(x)}. Go the other way wherever somebody is: that’s the ${names[on.at(-1)]}, and ${x} ^ ${names[on.at(-1)]} = **${g}**.`, view(on, 'hit'), m(), { g: 1 }); });
      stack.push(~w, ...par.flatMap((q, i) => q === w ? [i] : []));
    }
    add('done', `The answers are **${out.join(', ')}**. Four people, and only one trie. 🎉`, view([0]) + facts({ Answers: out.join(', ') }), m(), { win: 1 });
    return out;
  }, expect: [2, 3, 7],
  quiz: [['Why not simply delete the nodes when somebody leaves?', ['Other numbers may still use the same nodes', 'Python can’t remove a key from a dictionary', 'The trie would have to be sorted again'], 0, 'With a count, you see when the last one is gone.'],
    ['Where else does “come in, go out” help?', ['When a list has to be sorted by two keys', 'When a sliding window needs the best XOR inside', 'When all words have the same length'], 1, 'The new number comes in on the right, and the old one goes out on the left.']],
  practice: [[2935, 'Maximum Strong Pair XOR II', 'maximum-strong-pair-xor-ii', 'Hard'], [437, 'Path Sum III', 'path-sum-iii', 'Medium'], [1483, 'Kth Ancestor of a Tree Node', 'kth-ancestor-of-a-tree-node', 'Hard'], [2479, 'Maximum XOR of Two Non-Overlapping Subtrees', 'maximum-xor-of-two-non-overlapping-subtrees', 'Hard', 1]],
},
// ------------------------------------------------------------------ implicit tries
{
  id: 'a-set-is-a-flat-trie', emoji: '🧺', name: 'A set is a flat trie', group: 'Tries that you never build',
  signal: 'You only need to know if a beginning exists', lc: [3043, 'Find the Length of the Longest Common Prefix', 'find-the-length-of-the-longest-common-prefix', 'Medium'],
  idea: ['Before you write a trie in an interview, ask yourself: what do I really need from it? If it’s only “**does this beginning exist?**”, then there’s something shorter. Put all beginnings of all words into a set.',
    'Each entry in the set is one node of the trie. The set doesn’t know which node is below which one. But you don’t need that here, because you can **calculate** the parent: cut off the last letter, or for a number, `num // 10`.',
    'There’s one more small trick. Is a beginning already in the set? Then all of its shorter ones are in, too, so **stop**. That’s the same as sharing a path in a trie.'],
  edge: 'The digits of the numbers. But nobody draws them.', node: 'The beginning itself is the entry in the set.', why: 'A trie node and the text on the path to it are the same information.', cost: 'O(n · digits). For long texts, it’s O(length²) per word, and a real trie is better.',
  problem: 'Take one number from each array. How long can their common beginning be? Here: `[123, 1205, 18]` and `[1209, 56, 13]`.',
  trap: 'Go from **long to short** with the second array. The first hit is the longest one, and you can stop.',
  code: `def longestCommonPrefix(arr1, arr2):
    seen = set()¤init
    for num in arr1:
        while num and num not in seen:¤add
            seen.add(num)¤add
            num //= 10¤add
    best = 0
    for num in arr2:
        while num and num not in seen:¤cut
            num //= 10¤cut
        if num:¤hit
            best = max(best, len(str(num)))¤hit
    return best¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [123, 1205, 18], B = [1209, 56, 13], seen = []; let best = 0;
    const view = (a, b, y, c) => row(A, { label: 'First array', max: 76, cls: i => i === a ? 'now' : i < a || b >= 0 ? 'a' : '' }) + row(B, { label: 'Second array', max: 76, cls: i => i === b ? 'now' : b > i ? 'a' : '' }) + row([...String(y ?? '')].concat(Array(4 - String(y ?? '').length).fill('')), { label: 'What we look for', max: 48, cls: i => y === undefined || i >= String(y).length ? 'ghost' : c || 'now' }) + facts({ Best: best || '0' });
    const m = hot => panel('🧺', 'All beginnings', chips(seen.map(x => [x, undefined, x === hot ? 'got' : ''])));
    add('init', 'An empty set. We’ll fill it with all the beginnings of the first array.', view(-1, -1), m());
    A.forEach((x, i) => { const n = []; let z = x; while (z && !seen.includes(z)) { seen.push(z); n.push(z); z = Math.floor(z / 10); } add('add', `From **${x}**, we get ${list(n)}. ${z ? `The ${z} is already in, so **stop**: everything shorter is in, too.` : 'Always cut off the last digit.'}`, view(i, -1), m(), { g: 1 }); });
    B.forEach((y, i) => { let z = y; while (z && !seen.includes(z)) { const q = Math.floor(z / 10); add('cut', `**${z}** isn’t in the set. ${q ? `Cut off the last digit: ${q}.` : 'And nothing is left, so there’s no common beginning.'}`, view(9, i, z, 'bad'), m()); z = q; } if (z) { const l = String(z).length, r = l > best; best = Math.max(best, l); add('hit', `**${z}** is in the set! ${l === 1 ? 'That’s only 1 digit' : `That’s ${l} digits`}${r ? ', the best so far' : `, and we already have ${best}`}.`, view(9, i, z, 'hit'), m(z), { g: 1 }); } });
    add('done', `The longest common beginning has **${best}** digits: 120, from 1205 and 1209. 🎉`, view(9, 9), m(120), { win: 1 });
    return best;
  }, expect: 3,
  quiz: [['When do you need a **real** trie, and not only a set?', ['When you want to see everything below a node', 'When there are more than a thousand words', 'When the words contain capital letters'], 0, 'From a set, you can’t get the children. Autocomplete and searching with mistakes need them.'],
    ['Why does the first loop stop at a number that’s already in?', ['Because a set can’t hold the same number twice', 'Because the shorter ones are all in as well', 'Because the longest one has been found'], 1, 'Whoever put it in went on to the end, too.']],
  practice: [[14, 'Longest Common Prefix', 'longest-common-prefix', 'Easy'], [720, 'Longest Word in Dictionary', 'longest-word-in-dictionary', 'Medium'], [1316, 'Distinct Echo Substrings', 'distinct-echo-substrings', 'Hard']],
},
{
  id: 'the-trie-of-all-numbers', emoji: '🔢', name: 'The trie of all numbers', group: 'Tries that you never build',
  signal: 'Numbers in dictionary order', lc: [440, 'K-th Smallest in Lexicographical Order', 'k-th-smallest-in-lexicographical-order', 'Hard'],
  idea: ['Sort 1 to 25 like words in a dictionary: 1, 10, 11, …, 19, 2, 20, … That’s a walk through a trie! Below 1, there are 10 to 19. Below 2, there are 20 to 29. But for a billion numbers, you can’t build it.',
    'You don’t have to. In this trie, you can **calculate** everything. The first child of `prefix` is `prefix * 10`, and the next brother is `prefix + 1`. So you can walk through a trie that doesn’t exist.',
    'And the number of nodes below x is easy as well: count the range from x to x + 1, then from 10x to 10(x + 1), and so on, down to n. Is your target **behind** this whole branch? Jump over it. Is it inside? Go one step down.'],
  edge: 'The digits 0 to 9.', node: 'The number itself, and you can calculate how many are below it.', why: 'Dictionary order is exactly the order in which you meet the nodes from top to bottom, and from left to right.', cost: 'O(log² n). For a billion, that’s about a thousand steps.',
  problem: 'Sort the numbers from 1 to `n` like words. Which one is number `k`? Here: `n = 25` and `k = 15`.',
  trap: 'The last level is often **not full**. So count only up to n: `min(high, n + 1) - low`.',
  code: `def findKthNumber(n, k):
    def count_from(prefix):  # how many start with prefix?
        low, high, total = prefix, prefix + 1, 0
        while low <= n:
            total += min(high, n + 1) - low¤size
            low *= 10
            high *= 10
        return total
    prefix = 1¤init
    k -= 1¤init
    while k:
        count = count_from(prefix)
        if count <= k:
            k -= count¤jump
            prefix += 1¤jump
        else:
            k -= 1¤down
            prefix *= 10¤down
    return prefix¤done`, jump: 'Next move ⏭',
  run(add) {
    const n = 25; let x = 1, k = 14; const size = v => { let lo = v, hi = v + 1, t = 0; while (lo <= n) { t += Math.min(hi, n + 1) - lo; lo *= 10; hi *= 10; } return t; }, done = new Set();
    const view = (x, c = 'now') => { const top = +String(x)[0]; return row(range(1, 9), { label: 'The first level, and how many numbers each branch has', cls: i => i + 1 === x ? c : i + 1 === top ? 'a' : i + 1 < top ? 'off' : '', names: range(1, 9).map(size) }) + row(range(top * 10, top * 10 + 9).map(v => v <= n && x > 1 ? v : ''), { label: x > 1 ? `Below the ${top}` : 'Below', cls: i => { const v = top * 10 + i; return x < 2 || v > n ? 'ghost' : v === x ? c : v < x && x > 9 ? 'off' : ''; } }) + (c === 'hit' ? '' : facts({ 'Still to go': k || '0' })); };
    add('init', 'We stand on the **1**, and that’s number 1. So we still have to go **14** places further.', view(1), '');
    while (k) {
      const s = size(x); if (x < 10) add('size', `How many numbers start with ${x}? The ${x} itself, and ${s - 1} below it: **${s}**.`, view(x), '');
      if (s <= k) { k -= s; x++; add('jump', x <= 10 ? `The target is behind this branch. **Jump over** all ${s} of them, to the ${x}.` : `The ${x - 1} has nothing below it. Go on to the **${x}**.`, view(x), '', { g: 1 }); }
      else { k--; x *= 10; add('down', `The target is **inside** this branch. Go one step down, to the ${x}.`, view(x), '', { g: 1 }); }
    }
    add('done', `Nothing left to go. Number 15 is **${x}**. 🎉`, view(x, 'hit') + facts({ 'Number 15': x }), '', { win: 1 });
    return x;
  }, expect: 22,
  quiz: [['`n = 100`: how many numbers start with 1?', ['11', '12', '20'], 1, '1, then 10 to 19, and then only the 100.'],
    ['Which other trie can you walk through without building it?', ['The words of a normal dictionary', 'The names of all your files', 'All texts made of a, b and c up to length 9'], 2, 'You can calculate the children and the sizes. With real words, you never know what’s there.']],
  practice: [[386, 'Lexicographical Numbers', 'lexicographical-numbers', 'Medium'], [60, 'Permutation Sequence', 'permutation-sequence', 'Hard'], [1415, 'The k-th Lexicographical String of All Happy Strings of Length n', 'the-k-th-lexicographical-string-of-all-happy-strings-of-length-n', 'Medium']],
},
];

// The NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[208, 'Implement Trie (Prefix Tree)', 'implement-trie-prefix-tree', 'Medium'], 'A dictionary in a dictionary, and a flag where a word ends.'],
  [[211, 'Design Add and Search Words Data Structure', 'design-add-and-search-words-data-structure', 'Medium'], 'A dot fits every letter, so go into all the children.'],
  [[212, 'Word Search II', 'word-search-ii', 'Hard'], 'Walk through the grid and the trie at the same time. The lesson above adds the saw.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
