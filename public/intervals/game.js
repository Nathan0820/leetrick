// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, until } = PLAY, N = 7, NIGHTS = 12, FACES = [...'🐻🦊🐰🐺🦉🐸🐱'], clash = (a, b) => a[0] < b[1] && b[0] < a[1], KEYS = { start: g => g[0], short: g => g[1] - g[0], end: g => g[1] }, NAME = { start: 'who comes first', short: 'who stays the shortest', end: 'who leaves first' };
  const take = (G, key) => G.map((_, i) => i).sort((a, b) => KEYS[key](G[a]) - KEYS[key](G[b]) || a - b).reduce((s, i) => s.every(j => !clash(G[i], G[j])) ? [...s, i] : s, []); return {
  title: 'Which order is the right one?',
  intro: 'You can’t try all the selections. So put the guests <b>in order</b>, and then take everybody who still fits. But in which order? Try all three, and look which one fills the bed best.',
  deal: () => until(() => ({ guests: Array.from({ length: N }, () => { const n = 1 + rand(6), a = rand(NIGHTS - n + 1); return [a, a + n]; }), tried: {}, last: '', i: -1, got: [] }), ({ guests: G }) => { const e = take(G, 'end').length; return e > 3 && take(G, 'start').length < e && take(G, 'short').length < e && new Set(G.map(g => g[1])).size === N; }),
  show(g) {
    const { guests: G, tried, last, i, got } = g, sorted = i >= 0, order = G.map((_, k) => k).sort((a, b) => G[a][1] - G[b][1]), over = i === N, on = sorted ? got : last ? take(G, last) : [], cur = order[i], free = got.length ? G[got.at(-1)][1] : 0;
    return { over, table: `<div class="inn">${(sorted ? order : G.map((_, k) => k)).map((k, p) => { const [a, b] = G[k], has = on.includes(k); return `<div class="guest ${over && has ? 'won' : has ? 'got' : k === cur ? 'can' : sorted && p < i || last && !sorted ? 'full' : ''}"><span style="grid-column:${a + 1}/${b + 1}">${has ? '😴' : FACES[k]}</span></div>`; }).join('')}<div class="days" aria-hidden="true">${KIT.range(1, NIGHTS).map(n => `<span>${n}</span>`).join('')}</div></div>${sorted ? `<p class="lab">The bed is free again after night <b>${free}</b></p>` : ''}`,
      acts: over ? [] : sorted ? [['take', 'Give them the bed 🛏️'], ['skip', 'Send them away']] : [...Object.keys(KEYS).map(k => [k, `First ${NAME[k]}${tried[k] ? ` (${tried[k]})` : ''}`]), ...(tried.end ? [['go', 'Use the best order']] : [])],
      say: over ? `<b>${got.length} guests, and more isn’t possible.</b> You never had to look back at all the others. <b>One number</b> was enough: when is the bed free again?`
        : sorted ? `Sorted by the last night. Now the ${FACES[cur]} comes: night ${G[cur][0] + 1} to ${G[cur][1]}. Compare with <b>only one number</b>: does it fit?` : last ? '' : 'Which order do you try first?' };
  },
  act(g, v) {
    const { guests: G, tried, i, got } = g;
    if (i < 0) {
      if (v === 'go') { if (Math.max(...Object.values(tried)) !== tried.end) return [false, '']; g.i = 0; return [true, 'Yes: whoever leaves first leaves the most room for everybody after them.']; }
      g.last = v; tried[v] = take(G, v).length; const n = `<b>${tried[v]} guests.</b>`; return [null, v === 'start' ? `${n} Somebody comes early, but stays for a long time and blocks the bed.` : v === 'short' ? `${n} A short stay can lie right across two others, and then both have to go.` : `${n} Whoever leaves first gives the bed back <b>as early as possible</b>. That’s never worse.`];
    }
    const order = G.map((_, k) => k).sort((a, b) => G[a][1] - G[b][1]), k = order[i], free = got.length ? G[got.at(-1)][1] : 0, ok = G[k][0] >= free;
    if (ok !== (v === 'take')) return [false, ok ? `They come on night ${G[k][0] + 1}, and the bed is ${free ? `free after night ${free}` : 'still empty'}. So it fits.` : `They come on night ${G[k][0] + 1}, but the bed is only free after night ${free}.`];
    if (ok) got.push(k); g.i++; return [true, ok ? 'It fits.' : 'No room.'];
  },
  best(g) { const { guests: G, tried, i, got } = g; if (i < 0) return tried.end ? 'go' : 'end'; const k = G.map((_, k) => k).sort((a, b) => G[a][1] - G[b][1])[i]; return G[k][0] >= (got.length ? G[got.at(-1)][1] : 0) ? 'take' : 'skip'; },
}; })();
const IDEA = {
  to: 'the-best-one-thats-over',
  line: 'First **sort**, and then a single walk is enough. After sorting by the end, the whole past fits into **one number**: when is the bed free again?',
  code: [['def most_guests(guests):', ''], ['    guests.sort(key=lambda guest: guest[1])', 'First whoever **leaves first**'], ['    free, count = 0, 0', 'The one number that you remember'], ['    for start, end in guests:', ''], ['        if start >= free:', 'Is the bed free by then?'], ['            count += 1', '🛏️ Then they get it'], ['            free = end', 'And it’s free again when they leave'], ['    return count', '']],
  ask: ['Now you want to **merge** all the intervals that overlap into larger ones. What do you sort by?', ['By the start', 'By the end', 'By the length'], 0, 'Then the next interval can only touch the one that you’re building right now. The question decides the order: “as many as possible” wants the end, “put together” wants the start.'],
};
