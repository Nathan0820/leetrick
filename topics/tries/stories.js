// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, or in lessons.js for a trick.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, last = l => l.at(-1);
  const names = l => l.length > 1 ? `${l.slice(0, -1).map(b).join(', ')} and ${b(last(l))}` : b(l[0]);

  // ---------- tries ----------
  // spots: { beginning: [x, s] }. Block nca is the node of the beginning “ca”, and n is the root. Below the last letter of a word hangs its flag, fca.
  const trie = (S, spots, flags, { text = () => '🚩', w = .36 } = {}) => {
    const id = p => `n${p}`, flag = p => `f${p}`, all = Object.keys(spots).filter(Boolean), at = p => spots[p];
    const add = (k, [x, s], above, o) => { S.row([k], x, s, { link: 0, w: .56, h: .5, ...o }); delete S.now.to[k]; S.sit(k, [x, s]); const d = above ? x - S.now.block[above].x : -1; S.now.block[k].away = Math.sign(d) || (x < 0 ? -1 : 1); if (above) S.now.up[k] = above; };
    add('n', at(''), undefined, { w: .86, labels: ['root'] }); for (const p of all) add(id(p), at(p), id(p.slice(0, -1)), { o: 0, labels: [last(p)] });
    for (const p of flags) add(flag(p), [at(p)[0], at(p)[1] - .44], id(p), { o: 0, w, h: .3, c: 'done', labels: [text(p)] });
    return { id, flag, all, at, flags,
      // The colors: { color: [beginnings] }. All the other nodes are plain.
      paint(o = {}) { S.color('', 'n', ...all.map(id)); for (const k in o) S.color(k, ...[o[k]].flat().map(id)); },
      // The beginnings on the way to p, without the root.
      way: p => [...p].map((_, i) => p.slice(0, i + 1)) };
  };
  // The word of this call: small blocks at the top right, on a shelf of their own. Every letter in turn goes down the trie.
  const letters = (S, n, x, s) => {
    const id = i => `w${i}`, at = i => [x + i * .64, s]; S.shelf('word', x - .42, x + (n - 1) * .64 + .42, s); S.row(Array.from({ length: n }, (_, i) => id(i)), x, s, { link: 0, o: 0, w: .52, h: .46, gap: .64 });
    return { id, at, n, set(word) { for (let i = 0; i < n; i++) { if (word[i]) S.label(id(i), word[i]); S.show(id(i), word[i] ? 1 : 0); S.color('', id(i)); } },
      // The letters before i are done, and letter i is the one we need now.
      read(i, color = 'now') { for (let j = 0; j < n; j++) S.color(j < i ? 'dim' : j === i ? color : '', id(j)); } };
  };
  // insert(word): walk down, and make the nodes that aren't there yet. A new letter comes from the word, and flies to its place.
  const plant = (S, T, W, word, call, [walk, mark], first) => {
    const way = T.way(word), old = way.filter(p => S.now.block[T.id(p)].o), begin = () => { W.set(word); S.tray(call(word)); S.pin({ node: 'n' }); T.paint({ now: '' }); };
    if (old.length) S.beat(walk, 'Walk', `The ${names(old.map(last))} ${old.length > 1 ? 'are' : 'is'} ${b('already there')}. So we just walk along.`, [begin, ...old.map((p, i) => () => { W.read(i); S.pin({ node: T.id(p) }); T.paint({ now: p, a: way.slice(0, i) }); })]);
    way.slice(old.length).forEach((p, k) => {
      const i = old.length + k, spot = T.at(p), start = i ? [] : [begin];
      S.beat(k || old.length ? walk.slice(1) : walk, `New ${last(p)}`, (i === 0 ? first : '') + (i === 0 ? `The root has no ${b(last(p))} yet, so it gets a new node.` : k ? `The ${b(last(p))} is new, too. It goes below the ${last(way[i - 1])}.` : `Only the ${b(last(p))} is new. It goes below the ${last(way[i - 1])}.`),
        [...start, () => { W.read(i); S.now.up[T.id(p)] = null; S.sit(T.id(p), W.at(i)); S.show(T.id(p)); S.color('now', T.id(p)); }, () => { S.now.up[T.id(p)] = i ? T.id(way[i - 1]) : 'n'; S.sit(T.id(p), spot); S.pin({ node: T.id(p) }); T.paint({ now: p, a: way.slice(0, i) }); }]);
    });
    S.beat(mark, 'Flag', `${b(`“${word}”`)} ends here, so the ${last(word)} gets a ${b('flag')}.`, () => { W.read(9); S.show(T.flag(word)); });
  };

  return {
  // ---------- The basics ----------
  'basics': { cam: [-2.5, 3.35], phone: { cam: [-2.85, 3.35] }, high: 3.85, tilt: .04, slim: 1, pad: 26, room: 285, pins: { node: ['side', 'mid'] },
    set(S) { this.T = trie(S, { '': [0, 3.02], c: [-.75, 2.18], ca: [-.75, 1.34], car: [-1.3, .5], cat: [-.2, .5], d: [.75, 2.18], do: [.75, 1.34], dog: [.75, .5] }, ['car', 'cat', 'dog']); this.W = letters(S, 3, 1.72, 3.08); S.tray('words: none yet'); },
    run(S) {
      const { T, W } = this, words = ['car', 'cat', 'dog'], call = w => `words: ${b(words.slice(0, words.indexOf(w) + 1).join(', '))}`;
      S.step(); S.beat([0, 1], 'Start', `At first, there’s only the ${b('root')}. It means “no letters yet”. Every letter will be one step down.`);
      for (const w of words) { S.step(); plant(S, T, W, w, call, [[2, 3, 4, 5], 6], ''); }
      S.step(); S.beat(7, 'Back to the root', `Does a word begin with ${b('“ca”')}? Every search begins at the root.`, () => { T.paint({ now: '' }); S.pin({ node: 'n' }); W.set('ca'); S.tray(`search: ${b('ca')}`); });
      ['c', 'ca'].forEach((p, i) => { S.step(); S.beat([8, 9, 11], `Go to ${last(p)}`, `Is there ${i ? 'an' : 'a'} ${b(last(p))} below the ${i ? 'c' : 'root'}? ${b('Yes')}, so go down.`, [() => W.read(i), () => { T.paint({ now: p, a: i ? 'c' : [] }); S.pin({ node: T.id(p) }); }]); });
      S.step(); S.beat(12, 'Return True', `The letters are used up, and we’re still in the trie. We only needed ${b('2 steps')}, for any number of words. 🎉`, () => { W.read(9); T.paint({ done: ['c', 'ca'] }); });
    } },

  // ---------- Keep the best three ----------
  'keep-the-best-three': { cam: [-.5, 4.7], high: 4.1, tilt: .025, slim: 1, pad: 24, head: 2, room: 320, pins: {},
    set(S) {
      const words = this.words = ['box', 'bat', 'bus', 'bag', 'bed']; S.shelf('products', -.5, 4.6, 3.5); S.row(words.map(w => `p${w}`), 0, 3.5, { link: 0, w: .86, h: .5, labels: words });
      this.T = trie(S, { '': [.75, 2.7], b: [.75, 1.8], ba: [.5, .9], bag: [0, 0], bat: [1, 0], be: [2, .9], bed: [2, 0], bo: [3, .9], box: [3, 0], bu: [4, .9], bus: [4, 0] }, []);
      // Every node has a list. You only see the list of the yellow node, that's where we are.
      S.shelf('list', 1.65, 4.6, 2.2); S.row(['l0', 'l1', 'l2'], 2.12, 2.2, { link: 0, w: .86, h: .5, gap: .99, labels: ['', '', ''], c: 'glass' }); S.row(words.map(w => `q${w}`), 0, 3.5, { link: 0, o: 0, w: .86, h: .5, labels: words }); S.tray('products, still in the wrong order');
    },
    run(S) {
      const { T } = this, sorted = [...this.words].sort(), kept = {};
      // Go to the node p, and open its list.
      const open = (p, name = c('node')) => { const l = kept[p] || []; for (const w of sorted) S.show(`q${w}`, 0); [0, 1, 2].forEach(i => { S.label(`l${i}`, l[i] || ''); S.color(l[i] ? '' : 'glass', `l${i}`); }); S.tray(`<span>${name} ${b(p)}</span> <span>${b('its list')} on the right</span>`); };
      S.step(); S.beat(1, 'Sort', `Sort the products first. Then the first words of the alphabet also come ${b('first')} into the lists.`, () => { S.tray('products, now in order'); sorted.forEach((w, i) => { S.move(`p${w}`, i, 3.5, 0); S.now.block[`q${w}`].x = i; }); });
      for (const [i, w] of sorted.entries()) {
        S.step(); T.way(w).forEach((p, d) => {
          const l = kept[p] ||= [], full = l.length > 2, old = !!l.length, above = p.slice(0, -1);
          const go = [() => { S.color('dim', ...sorted.slice(0, i).map(x => `p${x}`)); S.color('now', `p${w}`); T.paint({ a: T.way(above), now: p }); S.show(T.id(p)); open(p); }];
          if (full) S.beat([6, 7], p, `The list at the ${b(p)} is ${b('full')}: ${names(l)} come first in the alphabet. So ${w} stays out.`, [...go, () => { S.color('bad', `p${w}`); S.color('done', 'l0', 'l1', 'l2'); }]);
          else { const k = l.length; S.beat([...(d ? [] : [3, 4]), 5, 6, 7, 8], p, old ? `${b(p)} is already there, and its list has room. So ${b(w)} goes ${b('behind')} ${l.at(-1)}.` : `Make a node for ${b(p)}. Its list is still empty, so ${b(w)} goes in.`, [...go, () => { S.copy(`q${w}`, `p${w}`, 2.12 + k * .99, 2.2, { c: 'now' }); }]); l.push(w); }
        });
      }
      const typed = 'bat'; [...typed].forEach((x, i) => {
        const p = typed.slice(0, i + 1), l = kept[p]; S.step(); S.beat(i ? [10, 11] : [9, 10, 11], `Type ${x}`, `Somebody types ${b(x)}. So take ${b('one step')} down, to ${b(p)}.`, () => { S.color('dim', ...sorted.map(w => `p${w}`)); T.paint({ a: T.way(typed.slice(0, i)), now: p }); open(p, 'typed:'); });
        S.beat(12, 'Read', `The list is ready: ${names(l)}. We ${b('don’t search')} at all.`, () => S.color('done', ...l.map((_, k) => `l${k}`)));
      });
      S.step(); S.beat(13, 'Return', `Three letters, three steps, three lists. The work was done ${b('before')} somebody typed. 🎉`, () => T.paint({ done: T.way(typed) }));
    } },

  // ---------- Implement Trie (Prefix Tree) ----------
  'lc-208': { cam: [-2.5, 3.35], phone: { cam: [-2.85, 3.35] }, high: 3.85, tilt: .04, slim: 1, pad: 26, room: 285, pins: { node: ['side', 'mid'] }, ran: { 5: '16,17|9,10,11,13,14', 6: '19|9,10,11,13,14', 7: '12,17|9,10,11,13,16' },
    set(S) {
      this.T = trie(S, { '': [0, 3.02], c: [-.75, 2.18], ca: [-.75, 1.34], car: [-1.3, .5], cat: [-.2, .5], d: [.85, 2.18], do: [.85, 1.34] }, ['car', 'cat', 'do']); this.W = letters(S, 3, 1.72, 3.08);
      S.none('nil', 1.5, .5); S.now.block.nil.away = 1; S.sit('nil', [1.5, .5]); S.now.block.nil.w = .56; S.now.block.nil.h = .5; S.show('nil', 0); S.now.up.nil = 'ndo'; S.tray(c('Trie()'));
    },
    run(S) {
      const { T, W } = this, call = f => w => c(`${f}("${w}")`), says = (f, w, v) => S.tray(`${call(f)(w)} → ${b(v ? 'True' : 'False')}`);
      // _walk(text): down the trie, letter by letter, as far as there's a path.
      const walk = (f, word, upto = word.length) => [() => { T.paint({ now: '' }); W.set(word); S.show('nil', 0); S.tray(call(f)(word)); S.pin({ node: 'n' }); for (const p of T.flags) S.color('done', T.flag(p)); }, ...T.way(word).slice(0, upto).map((p, i, way) => () => { W.read(i); S.pin({ node: T.id(p) }); T.paint({ now: p, a: way.slice(0, i) }); })];
      S.step(); S.beat(2, 'Start', `Here, only the ${b('root')} is there. Every letter will be one step down from it.`);
      S.step(); plant(S, T, W, 'car', call('insert'), [[4, 5, 6], 7], 'We begin at the root. ');
      S.step(); plant(S, T, W, 'cat', call('insert'), [[4, 5, 6], 7], '');
      S.step(); plant(S, T, W, 'do', call('insert'), [[4, 5, 6], 7], '');
      S.step(); S.beat([16, 9, 10, 11, 13], 'Walk', `Is “car” in the trie? Go down: ${names(['c', 'a', 'r'])} are all there.`, walk('search', 'car'));
      S.beat([14, 17], 'Flag?', `Yes, there’s a flag below the r. So “car” is a ${b('whole word')}.`, () => { W.read(9); T.paint({ done: T.way('car') }); says('search', 'car', 1); });
      S.step(); S.beat([16, 9, 10, 11, 13], 'Walk', `Now only “ca”. The ${names(['c', 'a'])} are there, too.`, walk('search', 'ca'));
      S.beat([14, 17], 'Flag?', `But there’s ${b('no flag')} right below the a. So “ca” is only the beginning of other words.`, () => { W.read(9); T.paint({ a: 'c', bad: 'ca' }); says('search', 'ca', 0); });
      S.step(); S.beat([19, 9, 10, 11, 13], 'Walk', `The same letters, but another question: does any word ${b('begin')} with “ca”?`, walk('startsWith', 'ca'));
      S.beat([14, 19], 'Enough', `The path is there, and that’s enough. Here, ${b('nobody asks for a flag')}.`, () => { W.read(9); T.paint({ done: T.way('ca') }); says('startsWith', 'ca', 1); });
      S.step(); S.beat([16, 9, 10, 11, 13], 'Walk', `The ${names(['d', 'o'])} are there.`, walk('search', 'dog', 2));
      S.beat([11, 12], 'No g', `But below the o, there’s no ${b('g')}. The path ends, so ${c('_walk')} gives back ${c('None')}.`, () => { W.read(2, 'bad'); T.paint({ a: ['d', 'do'] }); S.show('nil'); S.pin({ node: 'nil' }); });
      S.beat(17, 'Answer', `Without a path, there’s no word. The four answers were True, False, True and ${b('False')}. 🎉`, () => { says('search', 'dog', 0); });
    } },

  // ---------- Design Add and Search Words Data Structure ----------
  'lc-211': { cam: [-2.35, 3.35], high: 4.2, tilt: .04, slim: 1, pad: 26, head: 6, room: 300, pins: { node: ['side', 'mid'], i: ['up', 'lo'] }, ran: { 1: '15,16,17|9,10,12,18', 6: '12,13|10,15,16,17' },
    said: { 1: [['word', 'mad', '.ad'], ['i', '', '1']], 2: [['i', '1', '3']], 3: [['matches', '↩', 'True']], 4: [['word', '.ad', 'b..'], ['matches', '↩', 'True']] },
    set(S) { this.T = trie(S, { '': [0, 3.02], b: [-.75, 2.18], ba: [-.75, 1.34], bad: [-.75, .5], m: [.75, 2.18], ma: [.75, 1.34], mad: [.75, .5] }, ['bad', 'mad']); this.W = letters(S, 3, 1.72, 3.08); S.tray(c('WordDictionary()')); },
    run(S) {
      const { T, W } = this, add = w => c(`addWord("${w}")`), ask = w => c(`search("${w}")`), says = (w, v) => S.tray(`${ask(w)} → ${b(v ? 'True' : 'False')}`);
      const begin = w => () => { W.set(w); S.tray(ask(w)); W.read(0); S.pin({ node: 'n', i: 'w0' }); T.paint({ now: '' }); };
      // matches(node, i): we stand at the node of p, and need letter number i.
      const stand = (p, i = p.length, more) => () => { W.read(i); if (i < 3) S.pin({ i: `w${i}` }); else S.hide('i'); S.pin({ node: T.id(p) }); T.paint({ now: p, a: T.way(p).slice(0, -1), ...more }); };
      S.step(); S.beat([2, 4, 5, 6, 7], 'Add bad', `First, “bad”: every letter hangs below the one before it. The ${b('flag')} says that a word ends there.`, [() => { W.set('bad'); S.tray(add('bad')); }, ...T.way('bad').map((p, i) => () => { W.read(i); S.show(T.id(p)); }), () => { W.read(9); S.show(T.flag('bad')); }], .7);
      S.beat([4, 5, 6, 7], 'Add mad', `“mad” begins with another letter. So it gets a branch of its own, with ${b('its own')} a and d.`, [() => { W.set('mad'); S.tray(add('mad')); }, ...T.way('mad').map((p, i) => () => { W.read(i); S.show(T.id(p)); }), () => { W.read(9); S.show(T.flag('mad')); }], .7);
      S.step(); S.beat([18, 9, 10, 12, 15, 16, 17], 'The dot', `The first sign is a dot, so ${b('every')} child of the root fits: the b and the m.`, [begin('.ad'), () => T.paint({ now: '', a: ['b', 'm'] })]);
      S.beat(15, 'Try b', `We try them one after the other. First the ${b('b')}: does the rest, “ad”, fit below it?`, stand('b'));
      S.step(); S.beat([10, 12, 13, 14], 'Take a', `An ${b('a')} is a normal letter, so there’s only one way: is it below the b? Yes.`, stand('ba')); S.beat([10, 12, 13, 14], 'Take d', `And a ${b('d')} is below the a.`, stand('bad'));
      S.step(); S.beat([10, 11], 'Flag?', `The word is used up, and there’s a flag. ${b('Yes!')} One yes is enough, so nobody has to try the m.`, () => { W.read(9); S.hide('i'); T.paint({ done: T.way('bad') }); says('.ad', 1); });
      S.step(); S.beat([18, 9, 10, 12, 13, 14], 'Take b', `Now “b..”. The ${b('b')} is a letter, so we only go there.`, [begin('b..'), stand('b')]);
      S.beat([10, 12, 15, 16, 17], 'Two dots', `Then two dots. Try all the children, but here there’s only one each time: the ${names(['a', 'd'])}.`, [stand('ba'), stand('bad')]);
      S.beat([10, 11], 'Flag?', `The word is used up, and there’s a flag. So ${b('yes')} again.`, () => { W.read(9); S.hide('i'); T.paint({ done: T.way('bad') }); says('b..', 1); });
      S.step(); S.beat([18, 9, 10, 12, 15, 16, 17], 'The dot', `Now “.o.”. Again, the dot fits the ${b('b')} and the ${b('m')}.`, [begin('.o.'), () => T.paint({ now: '', a: ['b', 'm'] })]);
      S.beat(15, 'Try b', `First the ${b('b')}. Now we need an o.`, stand('b'));
      S.step(); S.beat([10, 12, 13], 'No o', `Below the b, there’s only an a, and ${b('no o')}. So this way says no.`, S.sum([[T.id('ba'), 'now', 'a'], '≠', [W.id(1), 'a', 'o']], { bad: 0, then: () => { W.read(1, 'bad'); T.paint({ bad: 'b' }); } }));
      S.beat([15, 16, 17], 'Try m', `Go back, and try the next child: the ${b('m')}.`, () => { stand('m')(); S.color('bad', T.id('b')); });
      S.beat([10, 12, 13], 'No o', `No o here, either. No child is left, so the answer is ${b('False')}. The three answers: True, True and False. 🎉`, S.sum([[T.id('ma'), 'now', 'a'], '≠', [W.id(1), 'a', 'o']], { bad: 0, then: () => { W.read(1, 'bad'); T.paint({ bad: ['b', 'm'] }); says('.o.', 0); } }));
    } },

  // ---------- Word Search II: Saw off the empty branch ----------
  'saw-off-the-branch': { cam: [-.5, 5.7], high: 4.25, tilt: .03, slim: 1, pad: 20, room: 300, pins: {},
    // Every step ends when its cell is covered. The recording stopped a little earlier.
    ran: { 2: '13|9,10,11,12,14,16,17,18,19', 5: '22,23|9,10,11,17,18,19,20,21', 7: '22,23|9,10,11,17,18,19,20,21', 8: '13|9,10,11,12,14,16,25,26,27', 11: '22,23|9,10,11,17,18,19,20,21', 12: '13|9,10,12,14,16,26,27', 13: '10,11|9,17,18,19,20', 14: '28|21,22,25,26' },
    said: { 2: [['board[0][1]', 'a', '.'], ['col', '0', '1'], ['letter', 'c', 'a']], 3: [['board[1][1]', 'r', '.'], ['row', '0', '1'], ['letter', 'a', 'r']], 4: [['board[1][2]', 's', '.'], ['found', 0, ['cars']], ['col', '1', '2']],
      8: [['board[1][1]', 'r', '.'], ['row', '0', '1'], ['letter', '', 'r']], 9: [['board[0][1]', 'a', '.'], ['row', '1', '0'], ['letter', 'r', 'a']], 10: [['board[0][2]', 't', '.'], ['found', 0, ['rat']], ['col', '1', '2']], 12: [['board[1][2]', 's', '.'], ['col', '1', '2'], ['letter', '', 's']], 13: [['row', '1', '1'], ['col', '2', '1'], ['inside', '', 'True']] },
    set(S) {
      this.T = trie(S, { '': [4.05, 3.54], c: [2.95, 2.76], ca: [2.95, 1.98], cat: [2.52, 1.2], car: [3.35, 1.2], cars: [3.35, .42], r: [4.25, 2.76], ra: [4.25, 1.98], rat: [4.25, 1.2], s: [5.15, 2.76], se: [5.15, 1.98], sea: [5.15, 1.2] }, ['cars', 'cat', 'rat', 'sea'], { text: p => p, w: .78 });
      this.B = ['cat', 'ors']; S.shelf('board', -.45, 1.85, 2.1); S.mark('board', 'board', .7, 2.1); S.shelf('found', -.45, 1.85, .5); S.mark('found', 'found', .7, .5);
      this.B.forEach((w, r) => [...w].forEach((l, k) => { S.row([`g${r}${k}`], k * .7, 2.1 + (1 - r) * .62, { link: 0, w: .66, h: .6, labels: [l] }); delete S.now.to[`g${r}${k}`]; }));
    },
    run(S) {
      const { T, B } = this, id = (r, k) => `g${r}${k}`, path = []; let word = '', found = 0;
      const paint = (color = 'now') => { S.uncolor(); for (const p of T.flags) S.color('done', T.flag(p)); path.forEach((g, i) => S.color(i === path.length - 1 ? color : 'a', g, T.id(word.slice(0, i + 1)))); };
      // The three moves of walk(): go to a cell, cover it with a dot, and take the flag. And on the way back: the letter comes back, and the branch may fall.
      const go = g => () => { path.push(g); word += B[g[1]][g[2]]; paint(); }, cover = () => S.label(last(path), '.');
      const take = () => { const f = T.flag(word), n = found++; return [() => S.color('now', f), () => { S.now.up[f] = null; S.color('done', f); S.move(f, -.02 + n * .72, .5); S.size(f, .68, .34); }, cover]; };
      const saw = () => { const g = last(path), p = word; return [() => { S.label(g, B[g[1]][g[2]]); S.color('', g); S.color('bad', T.id(p)); }, () => { const [x, s] = T.at(p); S.sit(T.id(p), [x, s - .55]); S.show(T.id(p), 0); path.pop(); word = word.slice(0, -1); paint(); }]; };
      const falls = () => b(last(word)), DOWN = [17, 18, 19, 20], IN = [9, 10, 12, 13], OUT = [9, 10, 11];
      S.step(); S.beat([1, 2, 3, 4, 5, 6], 'Plant', `On the left is the grid. All four words go into one trie, and below its last letter hangs the ${b('whole word')}. That’s its flag.`, ['cat', 'cars', 'rat', 'sea'].map(w => () => { for (const p of T.way(w)) S.show(T.id(p)); S.show(T.flag(w)); }), .8);
      S.step(); S.beat([7, 25, 26, 27, ...IN], 'Start at c', `The first cell is a ${b('c')}, and the root has a c, too. So go there ${b('in both')}: in the grid and in the trie.`, go('g00')); S.beat([14, 16], 'Cover it', `No flag here. A dot covers the c, so this word can’t use the cell twice.`, cover);
      S.step(); S.beat([17, 18, 19, ...IN, 11], 'Go to a', `Below the c is an o, but the trie has no o there. On the right is an ${b('a')}, and that fits.`, go('g01')); S.beat([14, 16], 'Cover it', `No flag, so just cover it.`, cover);
      S.step(); S.beat([17, ...IN], 'Go to r', `Below the a is an ${b('r')}, and the trie has one, too.`, go('g11')); S.beat([14, 16], 'Cover it', `No flag, so just cover it.`, cover);
      S.step(); S.beat([17, 18, 19, ...IN, 11], 'Go to s', `On the right is the ${b('s')}. It’s in the trie, too.`, go('g12')); S.beat([14, 15, 16], 'Found it', `Here’s a flag: ${b('cars')}! ${c('pop')} takes it out of the trie, and it goes into the list.`, take());
      S.step(); S.beat([...DOWN, 21, 22, 23], 'Saw off s', `Nothing is left below the s: no letter, and no flag. So nobody can find a ${b('new')} word there. Saw it off! 🪚`, saw()); S.beat([20, 21, 22, 23], 'Saw off r', `Back at the r. Now that’s empty, too. Saw it off.`, saw());
      S.step(); S.beat([18, 19, ...IN, 11], 'Go to t', `Back at the a. It still has a ${b('t')}, and there’s one on the right.`, go('g02')); S.beat([14, 15, 16], 'Found it', `Another flag: ${b('cat')}! Take it.`, take());
      S.step(); S.beat([...DOWN, 21, 22, 23], 'Saw off t', `The t is empty now.`, saw()); S.beat([20, 21, 22, 23], 'Saw off a', `The a is empty, too.`, saw()); S.beat([20, 21, 22, 23], 'Saw off c', `And so is the c. The ${b('whole branch')} is gone.`, saw());
      S.step(); S.beat([26, 27, ...OUT, 25], 'Next cells', `The next cells are a, t and o. The root has none of them, so each one is over after ${b('one look')}.`, ['g01', 'g02', 'g10'].map(g => () => { paint(); S.color('dim', g); }), .8); S.beat([26, 27, ...IN], 'Start at r', `The ${b('r')} is there. Begin again.`, go('g11')); S.beat([14, 16], 'Cover it', `No flag, so just cover it.`, cover);
      S.step(); S.beat([17, 18, ...IN, 11], 'Go to a', `Above the r is an ${b('a')}. That fits.`, go('g01')); S.beat([14, 16], 'Cover it', `No flag, so just cover it.`, cover);
      S.step(); S.beat([17, 18, 19, ...IN, 11], 'Go to t', `On the right is a ${b('t')}.`, go('g02')); S.beat([14, 15, 16], 'Found it', `And a flag: ${b('rat')}! That’s the third word.`, take());
      S.step(); S.beat([...DOWN, 21, 22, 23], 'Saw off t', `Nothing is left below the t.`, saw()); S.beat([20, 21, 22, 23], 'Saw off a', `Nothing below the a.`, saw()); S.beat([19, 20, 21, 22, 23], 'Saw off r', `And nothing below the r. Only one branch is left.`, saw());
      S.step(); S.beat([26, 27, ...IN], 'Start at s', `The last cell is an ${b('s')}, and the root still has one.`, go('g12')); S.beat([14, 16], 'Cover it', `No flag, so just cover it.`, cover);
      S.step(); S.beat([...DOWN, ...OUT], 'No e', `The trie wants an ${b('e')} now. But around the s, there’s only a t and an r. So turn around.`, ['g02', 'g11'].flatMap(g => S.sum([[g, 'now', g === 'g02' ? 't' : 'r'], '≠', [T.id('se'), 'b', 'e']], { quick: 1, bad: 0, first: () => { S.color('b', T.id('se')); S.color('bad', g); } })));
      S.step(); S.beat([21, 22], 'Keep it', `The s still has something below it, so we ${b('keep')} it. And the letter comes back.`, () => { S.label('g12', 's'); path.pop(); word = ''; paint(); });
      S.beat(28, 'Return', `Three words found. Only “sea” is still in the trie, because the grid doesn’t have it. 🎉`, () => S.color('done', ...['cat', 'cars', 'rat'].map(T.flag)));
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
