// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, mix, until, cell, grid, lab } = PLAY, NAMES = 'Anna Anton Alma Alan Albert Otto Olaf Oscar Osric Hugo Hubert Hilda Elsa Elias Elise Edith Edgar Edwin Clara Claus Conan Berta Bernd Bruno Brian Greta Gerda Marco Maria Martha Magnus'.split(' ');
  const have = (names, p) => names.filter(x => x.startsWith(p)).length, common = (names, x) => { let k = 0; while (k < x.length && have(names, x.slice(0, k + 1))) k++; return k; }, all = names => [...new Set(names.flatMap(x => [...x].map((_, k) => x.slice(0, k + 1))))]; return {
  title: 'Names that share their beginning',
  intro: 'Now build the tree that the scribe needed. Each name walks down from the top, one letter per step. As long as the letters <b>are already there</b>, nothing new is written. How far does each name get on the old path?',
  deal() {
    const g = until(() => ({ names: mix(NAMES).slice(0, 5), i: 1, ask: [] }), ({ names }) => { const c = names.map((x, i) => common(names.slice(0, i), x)).slice(1); return new Set(names.map(x => x[0])).size === 2 && c.some(x => !x) && c.some(x => x > 1) && Math.max(...names.map(x => x.length)) < 6; });
    const p = all(g.names).filter(x => have(g.names, x) > 1), two = p.filter(x => x.length > 1); g.ask = [two[rand(two.length)], mix(p.filter(x => x.length === 1))[0]]; return g;
  },
  show({ names, i, ask }) {
    const on = names.slice(0, i), P = all(on).sort(), leaves = P.filter(p => !P.some(q => q.length > p.length && q.startsWith(p))), x = names[i], q = ask[0], over = !x && !q, deep = Math.max(...P.map(p => p.length));
    const at = p => { const k = leaves.map((l, j) => l.startsWith(p) ? j : -1).filter(j => j >= 0); return [(k.reduce((a, b) => a + b, 0) / k.length + .5) / leaves.length * 100, p.length * 54 - 26]; };
    return { over, table: `${x ? `<div>${lab(`The next name`)}${grid([...x].map((c, k) => cell(c, 'nb', k + 1, `${x}: the old path goes up to ${x.slice(0, k + 1)}`)), x.length, 50)}</div>` : ''}<div class="full"><div class="r-tree" style="--th:${deep * 54}px;--tw:${Math.max(3, leaves.length) * 74}px;margin:auto"><svg viewBox="0 0 100 ${deep * 54}" preserveAspectRatio="none" aria-hidden="true">${P.map(p => { const [a, b] = at(p); if (p.length < 2) return ''; const [c, d] = at(p.slice(0, -1)); return `<path d="M${c} ${d}L${a} ${b}"/>`; }).join('')}</svg>${P.map(p => { const [a, b] = at(p), n = have(on, p); return cell(`${p.at(-1)}<small>${n}</small>`, over && n > 1 ? 'hit' : n > 1 ? 'a' : '', q && !x ? `@${p}` : undefined, `Node ${p}`).replace('class="gc', `style="left:${a}%;top:${b}px" class="gc`); }).join('')}</div></div>`,
      acts: x ? [[0, 'Not even the first letter']] : [],
      say: over ? `<b>The tree is ready, and it knows everything.</b> The names have ${names.join('').length} letters, but the tree has only ${P.length} nodes. And a question takes as many steps as it has letters, even with a million names.`
        : x ? `Here comes <b>${x}</b>. Tap the <b>last letter</b> that’s already on a path in the tree.` : `The numbers say how many names walk through a node. How many names begin with <b>“${q}”</b>? Tap the node that knows it.` };
  },
  act(g, v) {
    const { names, i } = g, x = names[i];
    if (x) {
      const k = common(names.slice(0, i), x); v = +v;
      if (v < k) return [false, `It goes further: “${x.slice(0, v + 1)}” is already there, too.`];
      if (v > k) return [false, `There’s no “${x.slice(0, v)}” in the tree yet. Walk down from the top, letter by letter.`];
      g.i++; return [true, k ? `“${x.slice(0, k)}” was already there, so only ${x.length - k} ${x.length - k === 1 ? 'node is' : 'nodes are'} new.` : 'Nobody begins like this yet, so it gets its own branch.'];
    }
    const q = g.ask[0]; v = v.slice(1); if (v !== q) return [false, `That node stands for “${v}”. Walk down from the top: ${[...q].join(', then ')}.`];
    g.ask.shift(); return [true, `Right, <b>${have(names, q)}</b> names. ${KIT.s1(q.length, 'step')}, and you didn’t read a single name.`];
  },
  best: ({ names, i, ask }) => names[i] ? common(names.slice(0, i), names[i]) : `@${ask[0]}`,
}; })();
const IDEA = {
  to: 'count-at-every-door',
  line: 'Words that begin the same **share the same path**. So you store each beginning only once, and every node can remember something about all the words below it.',
  code: [['root = {}', 'The top of the tree'], ['for name in names:', ''], ['    node = root', 'Each name starts at the top again'], ['    for letter in name:', 'One letter, one step'], ['        if letter not in node:', 'Is there no path yet?'], ['            node[letter] = {"count": 0}', 'Then write a new node'], ['        node = node[letter]', 'Walk down'], ['        node["count"] += 1', 'One more name passes here']],
  ask: ['There are 1,000,000 words in the tree. How many steps do you need to find out how many of them begin with “tre”?', ['3', 'About 20', 'About 1,000,000'], 0, 'One step per letter, and then the node tells you its number. How many words there are doesn’t matter at all.'],
};
