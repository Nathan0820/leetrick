// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, mix, until, lab, cell, grid } = PLAY, N = 5, sum = g => g.path.reduce((s, i) => s + g.w[i], 0), fits = g => g.next < N && sum(g) + g.w[g.next] <= g.goal;
  const count = (w, goal, i = 0, s = 0) => { let steps = 0, hits = s === goal ? 1 : 0; for (; i < N && s + w[i] <= goal; i++) { const [a, b] = count(w, goal, i + 1, s + w[i]); steps += a + 1; hits += b; } return [steps, hits]; }; return {
  title: 'Go deeper, cut, go back',
  intro: 'Which cheeses weigh <b>exactly</b> as much as the mule can carry? Find <b>all the ways</b>. This time you have a plan, so you can’t miss any: always go from small to large. After each step, decide: go deeper, or go back?',
  deal: () => until(() => ({ w: mix(KIT.range(2, 9)).slice(0, N).sort((a, b) => a - b), goal: 11 + rand(6), path: [], next: 0, log: [], found: 0 }), ({ w, goal }) => { const [steps, hits] = count(w, goal); return hits > 1 && steps > 7 && steps < 12; }),
  show(g) {
    const { w, goal, path, next, log, found, over } = g, s = sum(g), x = w[next], text = p => p.map(i => w[i]).join(' + ');
    return { over, table: `<div>${lab(`The mule carries ${goal}`)}${grid(w.map((v, i) => cell(`🧀 ${v}`, path.includes(i) ? 'a' : i === next && !over ? 'now' : i < next ? 'dim' : '')), N, 66)}</div>
      ${log.length ? `<div class="full" style="display:grid;justify-items:center">${lab('Your search, step by step')}<div class="r-log">${log.map(p => `<div style="--d:${p.length - 1}" class="${p.reduce((a, i) => a + w[i], 0) === goal ? 'hit' : String(p) === String(path) ? 'now' : ''}">${text(p)}${p.length > 1 ? ` = ${p.reduce((a, i) => a + w[i], 0)}` : ''}</div>`).join('')}</div></div>` : ''}`,
      acts: [...(next < N ? [['add', `Add the ${x} ⬇️`]] : []), ['back', path.length ? `Take the ${w[path.at(-1)]} back ⬆️` : 'I’m finished']],
      say: over ? `<b>You found ${found === 2 ? 'both' : `all ${found}`} ways, with only ${log.length} steps.</b> There are 32 different selections, but whole branches were cut off before you even entered them. And nothing was forgotten, because you had a plan.`
        : !path.length ? log.length ? `The mule is empty again. Everything that begins with the ${w[next - 1]} is done.` : 'The mule is empty. Begin with the smallest one.' : s === goal ? `<b>${text(path)} = ${goal}.</b> That’s one! Written down. ✍️` : `The mule carries <b>${s}</b> of ${goal}.${next < N ? ` The next one weighs ${x}.` : ' There are no larger ones left.'}` };
  },
  act(g, v) {
    const { w, goal, path, next } = g, s = sum(g), x = w[next];
    if (v === 'add') {
      if (!fits(g)) return [false, s === goal ? 'It’s already full. Everything more is too much, so go back.' : `${s} + ${x} = ${s + x}, and that’s too much. The later ones are <b>even heavier</b>. So cut off this branch, and go back.`];
      path.push(next); g.next++; g.log.push([...path]); if (sum(g) === goal) g.found++; return [true, ''];
    }
    if (fits(g)) return [false, path.length ? `Not yet: the ${x} still fits. If you go back now, you miss everything that comes with it.` : `Not yet: you haven’t tried to begin with the ${x}.`];
    if (!path.length) { g.over = true; return [true, '']; }
    const i = path.pop(); g.next = i + 1; return [true, `The ${w[i]} is out again. Now try what comes after it.`];
  },
  best: g => fits(g) ? 'add' : 'back',
}; })();
const IDEA = {
  to: 'can-it-still-work',
  line: 'You walked through a tree of choices: **take one, go deeper, take it back**. And as soon as a branch couldn’t work anymore, you cut it off.',
  code: [['def search(start, left):', '`left`: how much still fits on the mule'], ['    if left == 0:', 'Exactly full? Write it down'], ['        found.append(path[:])', ''], ['        return', ''], ['    for i in range(start, len(weights)):', 'Go from small to large'], ['        if weights[i] > left:', 'Too heavy, and all later ones are, too …'], ['            break', '… so cut off the branch ✂️'], ['        path.append(weights[i])', '⬇️ Add it'], ['        search(i + 1, left - weights[i])', 'Go deeper'], ['        path.pop()', '⬆️ Take it back, and try the next one']],
  ask: ['There are 20 cheeses, and you cut off **no** branches. How many selections do you look at?', ['20', '400', 'About a million'], 2, 'Each cheese is in or out, so it’s 2²⁰. That’s why a good reason to cut early is worth more than fast code.'],
};
