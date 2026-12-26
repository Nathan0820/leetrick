// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, mix, until, cell, grid, lab } = PLAY, MAX = 12, time = (g, k) => g.piles.reduce((s, p) => s + Math.ceil(p / k), 0), least = g => KIT.range(1, MAX).find(k => time(g, k) <= g.hours); return {
  title: 'The doors ask a question',
  intro: 'Nothing here is sorted, and still you can halve. Brother Odo must eat all the pancakes before the abbot comes back. Each hour, he eats from <b>one pile only</b>, always at the same speed. What’s the <b>slowest speed</b> that’s fast enough?',
  deal: () => until(() => ({ piles: mix([MAX, ...Array.from({ length: 3 }, () => 3 + rand(9))]), hours: 6 + rand(7), lo: 1, hi: MAX, k: 0, n: 0 }), g => { const x = least(g); return x > 2 && x < 10; }),
  show(g) {
    const { piles, hours, lo, hi, k, n } = g, over = lo === hi, t = k && time(g, k);
    return { over, table: `<div>${lab(k ? `At speed ${k}: how many hours for each pile?` : 'Four piles of pancakes')}${grid(piles.map(p => cell(`🥞 ${p}${k ? `<small>${KIT.s1(Math.ceil(p / k), 'hour')}</small>` : ''}`, k ? 'now' : '')), 4, 82)}</div>
      <div>${lab('Is this speed enough?')}${grid(KIT.range(1, MAX).map(s => s < lo ? cell(`${s}<small>no</small>`, 'bad') : s >= hi ? cell(`${s}<small>yes</small>`, 'hit') : cell(s, s === k ? 'now' : '', k ? undefined : s, `Try speed ${s}`)), 6, 58)}</div>`,
      acts: k ? [['slow', `Speeds 1 to ${k} are out`], ['fast', `${k} works, so faster ones do, too`]] : [],
      say: over ? `<b>Speed ${hi} is the slowest one that works.</b> You tried ${KIT.s1(n, 'speed')} out of ${MAX}. ${n > 4 ? 'If you always try the middle, 4 are enough.' : 'Halving never needs more than 4 here.'} The piles weren’t sorted, but the <b>answers</b> were: no, no, no, yes, yes.`
        : k ? `Together, that’s <b>${KIT.s1(t, 'hour')}</b>, and he has <b>${hours}</b>. What do you know now?` : `He has <b>${hours} hours</b>. Speed ${hi} works for sure. Which one do you try?` };
  },
  act(g, v) {
    const { k, hours } = g; if (!k) { g.k = +v; g.n++; return [null, '']; }
    const ok = time(g, k) <= hours; if (ok !== (v === 'fast')) return [false, ok ? `${time(g, k)} hours are enough. So ${k} works, and we only ask if something <b>slower</b> works, too.` : `${time(g, k)} hours are too many. If ${k} is too slow, then everything <b>slower</b> is, too.`];
    ok ? g.hi = k : g.lo = k + 1; g.k = 0; return [true, ok ? 'Right. The answer is this speed, or a slower one.' : 'Right. All of these are too slow, without a single test.'];
  },
  best: g => g.k ? time(g, g.k) <= g.hours ? 'fast' : 'slow' : Math.floor((g.lo + g.hi) / 2),
}; })();
const IDEA = {
  to: 'minimize-max',
  line: 'You didn’t search in a list. You **guessed the answer**, and one test told you which half is out. All you need are answers that go no, no, no, yes, yes.',
  code: [['def slowest_speed(piles, hours):', ''], ['    low, high = 1, max(piles)', 'All the doors'], ['    while low < high:', 'As long as more than one is left'], ['        speed = (low + high) // 2', 'Try the one in the middle'], ['        time = sum(ceil(pile / speed) for pile in piles)', 'The hours that you added up'], ['        if time <= hours:', ''], ['            high = speed', 'It works, so faster ones do, too'], ['        else:', ''], ['            low = speed + 1', 'Too slow, so all the slower ones are out'], ['    return low', 'The first “yes”']],
  ask: ['Which question can you **not** search like this?', ['Can a ship with this capacity bring everything in 5 days?', 'Does this number divide 60?', 'Are this many machines enough for today?'], 1, 'For divisors, the answers jump: 5 yes, 6 yes, 7 no, 8 no, 10 yes. If one answer tells you nothing about its neighbors, you can’t throw away a half.'],
};
