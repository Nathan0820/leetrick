// The interview plan: what to do on each day until the interview. It's worked out again every day from what's still open, so a missed day is no problem.
// The home page uses it, too. Saved as leetrick-plan: { date: the day of the interview, mins: minutes per day, base: with the basics?, done: ticked by hand, day: { d, keys } for today }.
const PLAN = (() => {
  const KEY = 'leetrick-plan', TIMES = [30, 60, 90, 120];
  // About how many minutes each thing takes. A guess, so change it if it doesn't fit you.
  const MIN = { day: 7, base: 8, trick: 10, write: 20, round: 8, talk: 8, full: 30, clues: 15 };
  // If there isn't time for everything, the last topics here are left out first. A judgment, like the must-know path.
  const FIRST = 'arrays-hashing two-pointers trees sliding-window binary-search graphs stack linked-list dp-1 backtracking heap intervals dp-2 greedy tries advanced-graphs bits math'.split(' ');
  const ORDER = [...new Set(STOPS.map(s => s.site))], hard = { Easy: 0, Medium: 1, Hard: 2 }; // the plan follows the order of the path
  const problems = Object.fromEntries(ORDER.map(site => [site, INDEX.classics.filter(c => c.site === site).sort((a, b) => hard[a.lc[3]] - hard[b.lc[3]])])), siteOf = Object.fromEntries(INDEX.classics.map(c => [c.lc[0], c.site]));
  const load = () => { const p = stored(KEY); return p.date ? { mins: 60, done: {}, ...p } : null; };
  const save = p => { try { p ? localStorage.setItem(KEY, JSON.stringify(p)) : localStorage.removeItem(KEY); } catch {} };
  const part = key => { const [kind, site, id] = key.split('/'); return { kind, site, id }; }, cost = key => MIN[part(key).kind];

  // What you've already done. closed: for good, or until you miss it in practice. did: at least today, even if it has to come back.
  function look(p) {
    const P = stored('leetrick-practice'), solved = Object.fromEntries(CHAPTERS.map(c => [c[0], stored(c[4])])), mocks = P.mocks || [], both = (site, id) => !!(solved[site][id + 0] && solved[site][id + 1]);
    const known = {}; for (const id in P.known || {}) if (P.known[id]) { const s = id.split('/')[0]; known[s] = (known[s] || 0) + 1; }
    const good = r => r.ok.filter(Boolean).length >= r.ok.filter(x => x !== null).length - 1, talked = new Set(mocks.filter(good).map(r => siteOf[r.n]));
    // A round or an interview that didn't go well comes back after a week, and not every day.
    const lately = d => d > dayNo() - 7, tried = new Set(mocks.filter(r => lately(r.d)).map(r => siteOf[r.n]));
    const byHand = key => (p.done || {})[key];
    const closed = key => { const { kind, site, id } = part(key); return byHand(key) === 1 || (kind === 'base' ? both(site, 'basics') : kind === 'trick' ? both(site, id) : kind === 'write' ? P.code?.[`${site}/${id}`] === 3 : kind === 'round' ? known[site] >= 5 || lately(P.rounds?.[site] || 0) : kind === 'talk' ? talked.has(site) || tried.has(site) : false); };
    const did = (key, d) => { const { kind, site } = part(key); return closed(key) || byHand(`${key}@${d}`) === 1 || (kind === 'day' ? P.last === d : kind === 'round' ? P.rounds?.[site] === d : kind === 'talk' ? mocks.some(r => r.d === d && siteOf[r.n] === site) : kind === 'full' ? mocks.some(r => r.d === d && r.full) : false); };
    return { closed, did };
  }
  // Everything that's still open, the most important things first: [key, level]. Up to level 3, it's what the “Am I ready?” page asks for.
  function open(p, closed) {
    const T = Object.fromEntries(FIRST.map(site => { const all = [[], [], [], []], add = (n, key) => { if (!closed(key)) all[n].push(key); }, tricks = STOPS.filter(s => s.site === site).map(s => `trick/${site}/${s.id}`), W = problems[site].map(c => `write/${site}/${c.id}`), written = W.filter(closed).length;
      if (p.base && tricks.some(t => !closed(t))) add(0, `base/${site}`); tricks.forEach((t, i) => add(i < 2 ? 0 : 1, t)); W.filter(w => !closed(w)).forEach((w, i) => add(Math.max(0, Math.min(3, i + written)), w)); add(0, `round/${site}`); add(1, `talk/${site}`);
      return [site, all]; }));
    const out = []; for (const n of [0, 1, 2]) for (const site of FIRST) for (const key of T[site][n]) out.push([key, n]);
    // After that: the other NeetCode problems, one from each topic in turn, the hard ones last.
    for (const h of [0, 1, 2]) for (let i = 0, any = true; any; i++) { any = false; for (const site of FIRST) { const L = T[site][3].filter(k => hard[problems[site].find(c => `write/${site}/${c.id}` === k).lc[3]] === h); if (L[i]) { out.push([L[i], 3]); any = true; } } }
    return out;
  }
  const KINDS = ['base', 'trick', 'write', 'round', 'talk'];
  // In which order you do them: topic by topic. In each topic: the basics, the tricks, the code, then recognize and explain. The extra problems come at the end.
  function inOrder(list) {
    const at = new Map(list.map(([k], i) => [k, i])), core = list.filter(x => x[1] < 3).map(x => x[0]), rank = k => { const { kind, site } = part(k); return [ORDER.indexOf(site), KINDS.indexOf(kind), at.get(k)]; };
    return [...core.sort((a, b) => { const x = rank(a), y = rank(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; }), ...list.filter(x => x[1] === 3).map(x => x[0])];
  }
  // How many whole interviews there are in the last days before the interview, one a day.
  const talks = n => n >= 21 ? 5 : n >= 10 ? 3 : n >= 5 ? 1 : 0;
  // The empty days from "from" to the day before the interview, and what each of them always has.
  function frame(p, from) {
    const n = p.date - from, days = [];
    for (let d = from; d < p.date; d++) { const left = p.date - d; if (left === 1) { days.push({ d, keys: ['day', 'clues'], room: 0 }); continue; } // the last day is a light one
      const keys = left <= talks(n) + 1 ? p.mins > 37 ? ['day', 'full'] : ['full'] : ['day']; days.push({ d, keys, room: p.mins - keys.reduce((t, k) => t + cost(k), 0) }); }
    return days;
  }
  function pack(p, from, keys) {
    const days = frame(p, from), rest = [...keys];
    for (const day of days) for (;;) { const i = rest.slice(0, 5).findIndex(k => cost(k) <= day.room + 2); if (i < 0) break; const [k] = rest.splice(i, 1); day.keys.push(k); day.room -= cost(k); }
    return { days, rest };
  }
  // The most that fits: as many of the important things as possible.
  function build(p, from, skip = []) {
    const { closed } = look(p), all = open(p, closed).filter(([k]) => !skip.includes(k)); let lo = 0, hi = all.length;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (pack(p, from, inOrder(all.slice(0, m))).rest.length) hi = m - 1; else lo = m; }
    // If there's more than enough time, take it slowly. The days that are still free get an interview once a week.
    const list = inOrder(all.slice(0, lo)); let pace = p.mins; if (lo === all.length) { for (let m = 30; m < pace; m += 5) if (!pack({ ...p, mins: m }, from, list).rest.length) pace = m; }
    const { days } = pack({ ...p, mins: pace }, from, list); let free = 0; for (const x of days) if (x.keys.join() === 'day' && free++ % 7 === 6) x.keys = p.mins > 37 ? ['day', 'full'] : ['full'];
    return { days, pace, out: all.slice(lo).filter(x => x[1] < 3).map(x => x[0]) };
  }
  // Today's list is made once a day, so it doesn't change while you work on it.
  function today(p, fresh) { const d = dayNo(); if (d < p.date && (fresh || p.day?.d !== d)) { p.day = { d, keys: build(p, d).days[0].keys }; save(p); } return d < p.date ? p.day.keys : []; }
  // [what's done today, how much there is]
  const count = p => { const { did } = look(p), keys = today(p), d = dayNo(); return keys.map(k => did(k, d)); };
  // The topics that don't get any place, and the shortest time per day in which everything fits, or at least every topic.
  const lost = (days, out) => { const has = new Set(days.flatMap(x => x.keys).map(k => part(k).site)); return FIRST.filter(s => !has.has(s) && out.some(k => part(k).site === s)); };
  const enough = (p, good) => [...TIMES, 180].find(mins => { if (mins <= p.mins) return; const b = build({ ...p, mins }, dayNo()); return good === 'topics' ? !lost(b.days, b.out).length : !b.out.length; });
  const say = (d, o = { weekday: 'long', month: 'long', day: 'numeric' }) => new Date(d * 864e5).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
  return { TIMES, MIN, FIRST, ORDER, load, save, part, cost, look, build, today, count, lost, enough, say, problems };
})();
