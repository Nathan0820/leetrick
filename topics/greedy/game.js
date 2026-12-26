// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, mix, until, cell, grid } = PLAY, N = 5, WHO = [['🏰', 'castle'], ['⛵', 'ferry'], ['🌾', 'mill'], ['🐝', 'beekeeper'], ['🐐', 'goat farm']], rest = ([cost, show]) => show - cost, need = (a, b) => Math.max(a[1], a[0] + b[1]);
  const one = () => { const cost = 1 + rand(6); return [cost, cost + rand(8)]; }, wins = ([a, b]) => need(a, b) < need(b, a) ? 0 : 1, total = list => { let have = 0, start = 0; for (const [c, s] of list) { if (have < s) { start += s - have; have = s; } have -= c; } return start; };
  const card = ([cost, show], icon, c, v, label) => cell(`<span>${icon}</span>show ${show}<br>costs ${cost}`, c, v, label); return {
  title: 'Only two at a time',
  intro: 'Five errands have 120 orders. But you don’t need them! Look at <b>only two</b> errands, and ask: which one should go first? If you find the rule for two, you can simply <b>sort</b> all of them.',
  deal() {
    const duel = ok => until(() => [one(), one()], d => { const w = wins(d), [a, b] = [d[w], d[1 - w]]; return need(d[0], d[1]) !== need(d[1], d[0]) && rest(a) > rest(b) && ok(a, b); });
    return { duels: [duel((a, b) => a[1] < b[1]), duel((a, b) => a[0] > b[0]), duel((a, b) => a[0] < b[0] && a[1] > b[1])], n: 0, all: until(() => Array.from({ length: N }, one), a => new Set(a.map(rest)).size === N && total([...a].sort((x, y) => x[0] - y[0])) > total([...a].sort((x, y) => rest(y) - rest(x)))), order: [] };
  },
  show(g) {
    const { duels, n, all, order } = g, over = order.length === N, D = duels[n], past = duels.slice(0, Math.min(n, 3));
    const log = past.length && n < 4 ? `<table><thead><tr><th></th><th>show</th><th>costs</th>${n > 3 ? '<th>rest</th>' : ''}</tr></thead><tbody>${past.flatMap((d, i) => [d[wins(d)], d[1 - wins(d)]].map((e, k) => `<tr class="${k ? '' : 'hit'}"><td>${i + 1}. ${k ? 'second' : 'first'}</td><td>${e[1]}</td><td>${e[0]}</td></tr>`)).join('')}</tbody></table>` : '';
    return { over, table: n < 3 ? `<div class="r-duel">${D.map((e, i) => card(e, WHO[i + n][0], '', `d${i}`, `The ${WHO[i + n][1]} first: show ${e[1]}, costs ${e[0]}`)).join('')}</div>${log}` : n < 4 ? log : `<div class="r-duel" style="grid-template-columns:repeat(auto-fit,minmax(84px,1fr));max-width:560px">${all.map((e, i) => { const k = order.indexOf(i); return card(e, WHO[i][0] + (k < 0 ? '' : ` ${k + 1}.`), k < 0 ? '' : 'hit', k < 0 ? `s${i}` : undefined, `The ${WHO[i][1]}: show ${e[1]}, costs ${e[0]}`); }).join('')}</div>`,
      acts: n === 3 ? [['cost', 'It costs less'], ['show', 'It wants to see more'], ['rest', 'It leaves more: show − costs']] : [],
      say: over ? `<b>In this order, ${total(order.map(i => all[i]))} loaves are enough, and fewer never are.</b> If two neighbors stood the other way around, swapping them would never make it worse. So the sorted order is the best one, and you didn’t try the other 119.`
        : n < 3 ? `Pair ${n + 1} of 3. Which errand should go <b>first</b>, so that you need fewer loaves?` : n < 4 ? 'The green ones had to go first. What do <b>all three</b> have in common, compared with their partner?' : 'Now use the rule, and sort all five. Who’s next?' };
  },
  act(g, v) {
    const { duels, n, all, order } = g, k = +v.slice(1);
    if (n < 3) { const d = duels[n], w = wins(d), a = d[k], b = d[1 - k], text = `This one first: you need ${need(a, b)}. The other one first: ${need(b, a)}.`; if (k !== w) return [false, `${text} Try it with your fingers: first ${b[1]}, then ${b[0]} are gone.`]; g.n++; return [true, text]; }
    if (n < 4) { if (v !== 'rest') { const i = duels.findIndex(d => { const a = d[wins(d)], b = d[1 - wins(d)]; return v === 'cost' ? a[0] >= b[0] : a[1] <= b[1]; }), d = duels[i], a = d[wins(d)], b = d[1 - wins(d)]; return [false, `Look at pair ${i + 1}: the first one ${v === 'cost' ? `costs ${a[0]}, and the second one ${b[0]}` : `wants to see ${a[1]}, and the second one ${b[1]}`}. So that’s not it.`]; } g.n++; return [true, 'Yes! Show minus costs is what you <b>still have afterward</b>. The one that leaves more helps the others, so it goes first.']; }
    const left = all.map((_, i) => i).filter(i => !order.includes(i)), top = left.reduce((a, b) => rest(all[b]) > rest(all[a]) ? b : a), [c, s] = all[k];
    if (k !== top) return [false, `This one leaves ${s} − ${c} = ${s - c}. Somebody else leaves more.`]; order.push(k); return [true, `${s} − ${c} = ${s - c}, and nobody leaves more.`];
  },
  best(g) { if (g.n < 3) return `d${wins(g.duels[g.n])}`; if (g.n < 4) return 'rest'; const left = g.all.map((_, i) => i).filter(i => !g.order.includes(i)); return `s${left.reduce((a, b) => rest(g.all[b]) > rest(g.all[a]) ? b : a)}`; },
}; })();
const IDEA = {
  to: 'swap-two-neighbors',
  line: 'You didn’t trust your gut. You **swapped two neighbors** and saw what’s better. If a rule wins every swap, the sorted order is the best one, and greedy is allowed.',
  code: [['def fewest_loaves(errands):', ''], ['    errands.sort(key=lambda e: e[0] - e[1])', 'Costs − show: whoever leaves the most goes first'], ['    start = have = 0', ''], ['    for cost, show in errands:', 'One after the other. Never go back'], ['        if have < show:', 'Not enough loaves to show?'], ['            start += show - have', 'Then you should have brought more'], ['            have = show', ''], ['        have -= cost', 'The visit costs some of them'], ['    return start', '']],
  ask: ['You have coins with 1, 3 and 4, and you want to pay 6 with as few coins as possible. You always take the **largest coin first**. Is that right?', ['Yes, large coins are always better', 'No: 4 + 1 + 1 needs three coins, but 3 + 3 only two', 'Yes, but only if you sort first'], 1, 'Greedy without a reason is only a guess. The 4 spoils something later. If you find such a counterexample, you need DP.'],
};
