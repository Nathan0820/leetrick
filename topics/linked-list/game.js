// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { mix } = PLAY, N = 4; return {
  title: 'Turn the arrows, lose nothing',
  intro: 'A list is only held together by its arrows. Turn <b>all of them</b> around, so that the last one comes first. You have three hands: <b>before</b>, <b>node</b> and <b>next</b>. If you turn an arrow too early, the rest of the list is gone!',
  deal: () => ({ v: mix(KIT.range(1, 9)).slice(0, N), before: -1, node: 0, next: null, turned: false }),
  show({ v, before, node, next, turned, over }) {
    const end = node === N, links = v.map((_, i) => i === N - 1 ? node > i || turned && node === i ? ' ' : '0' : i + 1 < node || i + 1 === node && turned ? '<' : i + 1 === node || i === node && turned ? ' ' : '>').join('');
    const ptr = { before, node, next: next ?? -1 }, w = i => i < 0 || i >= N ? 'None' : v[i];
    return { over, table: `<div class="full">${KIT.chain(v, { max: 52, links, ptr, is: { hit: i => i < node || i === node && turned, nb: i => i === node } })}</div>${KIT.facts({ before: w(before), node: w(node), next: next === null ? '–' : w(next) })}`,
      acts: end ? [['h0', `Begin at the ${v[0]}`], ['h1', `Begin at the ${v[N - 1]}`]] : [['save', 'Hold on to the next one ✋'], ['turn', 'Turn the arrow ↩️'], ['step', 'All hands move on 👣']],
      say: over ? `<b>The whole list is turned around, and nothing got lost!</b> The new list begins at <b>before</b>. You needed only three hands, no matter how long the list is.`
        : end ? 'There’s no node left. Where does the new list begin?' : `You’re at the <b>${v[node]}</b>. ${turned ? 'Its arrow points back.' : next === null ? 'Its arrow is the only way to the rest.' : `You’re holding on to ${next < N ? `the ${v[next]}` : 'nothing, because this is the last one'}.`}` };
  },
  act(g, v) {
    const { node, next, turned } = g, x = g.v[node];
    if (v === 'h1') { g.over = true; return [true, '']; } if (v === 'h0') return [false, `The ${g.v[0]} was the first one. Now its arrow points to nothing, so it’s the <b>end</b>.`];
    if (v === 'save') { if (next !== null) return [false, 'You’re already holding on to it.']; g.next = node + 1; return [true, node + 1 < N ? `Now the ${g.v[node + 1]} can’t get lost.` : 'Behind it is nothing, and that’s fine, too.']; }
    if (v === 'turn') { if (next === null) return [false, node + 1 < N ? `Stop! Nobody is holding the ${g.v[node + 1]}. If the arrow turns now, the <b>whole rest</b> floats away.` : 'First look what’s behind it, even if it’s nothing.']; if (turned) return [false, 'It’s already turned around.']; g.turned = true; return [true, g.before < 0 ? `The ${x} now points to nothing. It will be the last one.` : `The ${x} now points back to the ${g.v[g.before]}.`]; }
    if (!turned) return [false, `Not yet. The arrow of the ${x} still points forward.`];
    g.before = node; g.node = next; g.next = null; g.turned = false; return [true, 'Each hand moves on by one place.'];
  },
  best: g => g.node === N ? 'h1' : g.next === null ? 'save' : g.turned ? 'step' : 'turn',
}; })();
const IDEA = {
  to: 'pull-to-the-front',
  line: 'In a list, the arrow is the **only way** to the rest. So the order is always the same: first hold on, then turn, then move on.',
  code: [['def reverse(head):', ''], ['    before, node = None, head', 'Two hands. Behind the first node, there’s nothing'], ['    while node:', ''], ['        next_node = node.next', '✋ Hold on to the next one'], ['        node.next = before', '↩️ Turn the arrow'], ['        before = node', '👣 All hands move on'], ['        node = next_node', ''], ['    return before', 'The last node is the new first one']],
  ask: ['You want to put a new node between A and B. A points to B. Which arrow comes **first**?', ['A points to the new one', 'The new one points to B', 'It doesn’t matter'], 1, 'If A lets go first, nobody knows where B is anymore. First connect the new one to the rest, then turn the old arrow.'],
};
