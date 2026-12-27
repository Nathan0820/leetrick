// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, until, cell, lab } = PLAY, NTH = ['first', 'second', 'third'], xor = P => P.reduce((a, b) => a ^ b, 0), good = P => P.flatMap((p, i) => (p ^ xor(P)) < p ? [[i, p ^ xor(P)]] : []), changed = g => g.now.findIndex((x, i) => x !== g.plates[i]); return {
  title: 'Leave nothing but pairs',
  intro: 'Now look at the plates like a computer: each number is made of a <b>4</b>, a <b>2</b> and a <b>1</b>. The trick against Otto: after your turn, each column must have an <b>even</b> number of ones. Tap the bits of <b>one plate</b> to change it.',
  deal: () => { const P = until(() => [0, 1, 2].map(() => 1 + rand(7)), P => new Set(P).size === 3 && good(P).length === 1 && good(P)[0][1] && P.reduce((a, b) => a + b) < 16); return { plates: P, now: [...P], turns: 0 }; },
  show(g) {
    const { plates: P, now, over } = g, x = xor(now), i = changed(g), d = i < 0 ? 0 : P[i] - now[i], names = [4, 2, 1];
    const rows = P.map((p, k) => [`<div class="gc bare" style="font-size:14px;letter-spacing:-3px;line-height:1.2">${'🍪'.repeat(now[k]) || '–'}</div>`, ...names.map(b => cell(now[k] & b ? 1 : 0, now[k] & b ? k === i ? 'now' : 'a' : 'dim', over ? undefined : `${k}${b}`, `${NTH[k]} plate, the ${b}: ${now[k] & b ? 1 : 0}`)), cell(k === i ? `${p}→${now[k]}` : now[k], 'bare')]).flat();
    return { over, table: `<div>${lab('Each plate, made of 4, 2 and 1')}<div class="rs" style="grid-template-columns:minmax(0,74px) repeat(3,minmax(0,50px)) minmax(0,54px);width:300px">${cell('', 'bare')}${names.map(b => cell(b, 'bare')).join('')}${cell('', 'bare')}${rows.join('')}${cell('<small>ones</small>', 'bare')}${names.map(b => cell(x & b ? 'odd' : 'even', `${x & b ? 'bad' : 'hit'} parity`)).join('')}${cell('', 'bare')}</div></div>`,
      acts: [['take', d > 0 ? `Take ${KIT.s1(d, 'cookie')} 🍪` : 'Take cookies 🍪']],
      say: over ? `<b>The last cookie is yours!</b> After each of your turns, all the ones were in pairs. Otto had to take something, so he <b>always broke a pair</b>. That’s XOR: pairs cancel out, and 0 means that everything has a partner.`
        : i < 0 ? 'Which columns are <b>odd</b>? Find a plate where you can flip exactly these bits.' : x ? 'Some columns are still odd.' : d > 0 ? 'All the columns are even. Take them!' : 'All even, but the plate got fuller.' };
  },
  act(g, v) {
    const { plates: P, now } = g;
    if (v !== 'take') { const k = +v[0], b = +v[1], i = changed(g); if (i >= 0 && i !== k) { now[i] = P[i]; now[k] ^= b; return [null, 'Only one plate per turn, so the other one is back as it was.']; } now[k] ^= b; return [null, '']; }
    const i = changed(g); if (i < 0) return [false, 'You have to take at least one cookie. Tap some bits first.'];
    if (now[i] > P[i]) return [false, `That would be ${now[i]} cookies instead of ${P[i]}. You can’t put any on the plate, so flip the bits of another one.`];
    if (xor(now)) return [false, 'Not yet: a column is still odd, and then Otto could make them all even.'];
    g.plates = [...now]; g.turns++; if (!now.some(Boolean)) { g.over = true; return [true, '']; }
    const full = [0, 1, 2].filter(k => now[k]), k = full[rand(full.length)], n = 1 + rand(now[k]); g.plates[k] -= n; g.now = [...g.plates]; return [true, `All even! Whatever Otto does, he makes a column odd. He takes <b>${KIT.s1(n, 'cookie')}</b> from the ${NTH[k]} plate.`];
  },
  best(g) { const [i, to] = good(g.plates)[0], c = changed(g), diff = g.now[i] ^ to; if (c >= 0 && c !== i) return `${i}${[4, 2, 1].find(b => (g.plates[i] ^ to) & b)}`; return diff ? `${i}${[4, 2, 1].find(b => diff & b)}` : 'take'; },
}; })();
const IDEA = {
  to: 'split-them-by-one-bit',
  line: 'XOR asks each column only one thing: **is the number of ones odd?** Everything that comes in pairs disappears. That’s why it finds what has no partner.',
  code: [['odd = 0', ''], ['for plate in plates:', ''], ['    odd ^= plate', 'The bottom row: a 1 where the column is **odd**'], ['for i, plate in enumerate(plates):', 'Which plate can you use?'], ['    stay = plate ^ odd', 'Flip exactly the odd columns'], ['    if stay < plate:', 'Only if that makes the plate emptier'], ['        plates[i] = stay', 'Take the rest. Now everything is even'], ['        break', '']],
  ask: ['In a list, every number is there twice, except for one. How do you find it in one walk and **without extra memory**?', ['XOR all of the numbers', 'Add all of the numbers', 'Sort them, and look at the neighbors'], 0, 'x ^ x = 0, so all the pairs cancel out, in any order. What stays is the one without a partner.'],
};
