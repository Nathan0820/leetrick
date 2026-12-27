// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { mix, until, lab } = PLAY, N = 7;
  const pops = h => { const s = [], out = []; h.forEach(x => { let c = 0; while (s.length && s.at(-1) < x) { s.pop(); c++; } s.push(x); out.push(c); }); return out; }; return {
  title: 'Who’s still waiting?',
  intro: 'Monks walk in one by one. Each one waits until <b>somebody taller</b> comes in after him. Whoever is waiting stands on a pile, the newest on top. When a new monk comes in, who gets his answer?',
  deal: () => until(() => { const h = mix(KIT.range(1, 9)).slice(0, N); return { h, i: 1, pile: [0], got: {} }; }, ({ h }) => { const p = pops(h), sum = p.reduce((a, b) => a + b, 0); return sum > 3 && sum < 6 && p.some(x => x > 1) && p[1] === 0; }),
  show({ h, i, pile, got }) {
    const over = i === N, x = h[i], top = h[pile.at(-1)];
    return { over, table: `<div class="full">${lab('The monks, and how tall they are')}<div class="r-bars">${h.map((v, k) => `<div class="gc ${k > i ? 'ghost' : k === i ? 'nb' : k in got ? 'hit' : k === pile.at(-1) && !over ? 'now' : 'a'}" style="height:${k > i ? 30 : v * 13 + 28}px">${k > i ? '?' : v}${k in got ? `<small>→ ${got[k]}</small>` : ''}</div>`).join('')}</div></div>
      <div>${lab('The pile of the waiting, the top is on the right')}<div class="chips">${pile.map((k, j) => `<span class="chip ${j === pile.length - 1 && !over ? 'k-now' : 'k-a'}"><b>${h[k]}</b></span>`).join('') || '<em>Nobody is waiting</em>'}</div></div>`,
      acts: [...(pile.length ? [['pop', `The ${top} gets his answer`]] : []), ['push', `The ${x} joins the pile`]],
      say: over ? `<b>Everybody is in.</b> The pile always went down from tall to small, so you only had to look at the <b>top</b>. Each monk joined once and left at most once: that’s at most ${2 * N} steps.${pile.length ? ` For the last ${pile.length === 1 ? 'one' : pile.length}, nobody taller came.` : ''}`
        : pile.length ? `A monk of size <b>${x}</b> comes in. On top of the pile waits the <b>${top}</b>.` : `The pile is empty, and the <b>${x}</b> is still at the door.` };
  },
  act(g, v) {
    const { h, i, pile } = g, x = h[i], top = h[pile.at(-1)];
    if (v === 'pop' && top > x) return [false, `The ${x} isn’t taller than the ${top}. And below him, everybody is <b>even taller</b>, so nobody gets an answer now.`];
    if (v === 'pop') { g.got[pile.pop()] = x; return [true, `The ${top} was waiting for somebody taller, and here’s the ${x}. He leaves the pile.`]; }
    if (pile.length && top < x) return [false, `Wait! The ${top} on top is smaller than the ${x}. So he’s found somebody taller, and has to leave first.`];
    pile.push(i); g.i++; return [true, `Now the ${x} waits, too.`];
  },
  best: ({ h, i, pile }) => pile.length && h[pile.at(-1)] < h[i] ? 'pop' : 'push',
}; })();
const IDEA = {
  to: 'go-around-twice',
  line: 'The pile holds everybody who’s **still waiting**. The newest one is on top and gets served first. And as soon as the top can’t leave, nobody below can.',
  code: [['def next_taller(sizes):', ''], ['    answer = [-1] * len(sizes)', 'At first, nobody has an answer'], ['    waiting = []', 'The pile'], ['    for i, size in enumerate(sizes):', 'A new monk comes in'], ['        while waiting and sizes[waiting[-1]] < size:', 'Is the one on top smaller?'], ['            answer[waiting.pop()] = size', 'Then he gets his answer, and leaves'], ['        waiting.append(i)', 'Now the new one waits, too'], ['    return answer', '']],
  ask: ['Which of these problems has the same pile of waiting things?', ['How many days until it gets warmer than today?', 'What’s the shortest way out of a maze?', 'Which two numbers add up to 20?'], 0, 'Each day waits for a warmer one, just like the monks. And it’s the same with brackets: the newest open one must be closed first.'],
};
