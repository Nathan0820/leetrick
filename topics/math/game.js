// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, mix, cell, grid, lab } = PLAY, NUMS = [28, 30, 36, 40, 42, 45, 48, 54, 60];
  const offer = g => { const q = Math.floor(g.n / g.t), wrong = [q + 1, q - 1].filter(x => x >= g.t && x * g.t !== g.n); g.opts = mix([q, wrong[rand(wrong.length)] ?? q + 1]); }; return {
  title: 'Every divisor has a partner',
  intro: 'In the tax game, the abbot gets all the divisors of your number. So how do you find them <b>quickly</b>? Test 1, 2, 3 and so on. But each divisor brings a <b>partner</b>, and that’s why you can stop surprisingly early. When?',
  deal() { const g = { n: NUMS[rand(NUMS.length)], t: 1, pairs: [] }; offer(g); return g; },
  show(g) {
    const { n, t, pairs, opts, over } = g, low = pairs.map(p => p[0]), high = pairs.filter(p => p[0] !== p[1]).map(p => p[1]).reverse(), all = [...low, ...(over ? [] : ['…']), ...high];
    return { over, table: `<div>${lab(`The divisors of ${n}, from both ends`)}${grid(all.map(x => x === '…' ? cell('…', 'ghost') : cell(x, over ? 'hit' : x === low.at(-1) || x === high[0] ? 'now' : 'a')), Math.min(all.length, 6), 54)}</div><div>${lab('What you’ve tested')}${grid(KIT.range(1, t).map(x => cell(x, over && x === t ? 'dim' : x === t ? 'nb' : low.includes(x) ? 'a' : 'dim')), Math.min(8, t), 44)}</div>`,
      acts: [...opts.map(x => [`p${x}`, `Yes: ${t} · ${x} = ${n}`]), ['no', `${t} doesn’t divide ${n}`], ['stop', 'Stop, we have all of them 🛑']],
      say: over ? `<b>${n} has ${low.length + high.length} divisors, and ${t - 1} tests were enough.</b> In each pair, one partner is at most √${n}, because two larger ones would give more than ${n}. For a number around a million, that’s 1,000 tests and not a million.` : `Test the <b>${t}</b>. Does it divide ${n}? Or do we have all of them?` };
  },
  act(g, v) {
    const { n, t, pairs } = g;
    if (t * t > n) { if (v !== 'stop') return [false, `${t} · ${t} = ${t * t}, and that’s already more than ${n}. A partner of the ${t} would be <b>smaller</b> than ${t}, and you’ve tested all of those.`]; g.over = true; return [true, '']; }
    if (v === 'stop') return [false, `Not yet. ${t} · ${t} = ${t * t} isn’t more than ${n}, so there could still be a pair in the middle.`];
    const ok = n % t === 0; if (v === 'no') { if (ok) return [false, `It does: ${t} · ${n / t} = ${n}.`]; } else { const x = +v.slice(1); if (x * t !== n) return [false, `${t} · ${x} = ${t * x}, and not ${n}.`]; pairs.push([t, x]); }
    g.t++; offer(g); return [true, ok ? n / t === t ? `The ${t} is its <b>own partner</b>, so it counts only once.` : `One test, and <b>two</b> divisors: ${t} and ${n / t}.` : `Right, ${t} leaves a remainder of ${n % t}.`];
  },
  best: ({ n, t }) => t * t > n ? 'stop' : n % t ? 'no' : `p${n / t}`,
}; })();
const IDEA = {
  to: 'who-has-no-partner',
  line: 'You didn’t calculate faster. You **saw something** that saves most of the work: divisors come in pairs, and they meet at the root. In math problems, look for this first, and then write the loop.',
  code: [['def divisors(n):', ''], ['    found = set()', ''], ['    test = 1', 'Begin with the 1'], ['    while test * test <= n:', 'Stop when the partners meet: at √n 🛑'], ['        if n % test == 0:', 'Does it divide n?'], ['            found.add(test)', 'One test …'], ['            found.add(n // test)', '… and the partner comes for free'], ['        test += 1', ''], ['    return found', 'A set, so 6 · 6 counts only once']],
  ask: ['Is 1,000,003 a prime number? Up to which number do you have to test?', ['Up to about 1,000', 'Up to about 500,000', 'Up to 1,000,002'], 0, 'If it had a divisor, one of the two partners would be at most √1,000,003, so about 1,000. If you find nothing up to there, it’s prime.'],
};
