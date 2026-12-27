// The three rounds of a chapter's game: try it, the clever way, and the idea in code.
// Each chapter has a game.js with ROUND (the guided round) and IDEA (the code, line by line, and one question).
// ROUND: { title, intro, first, deal(), show(g), act(g, v), best(g) }. first: it comes before the free game.
//   show  returns { table, say, acts: [[value, label]], over }. Everything in the table with data-v can be tapped.
//   act   changes g and returns [ok, text]. ok: true, false, or null if it was neither right nor wrong.
//   best  returns the right next value. The button "Show me" points at it.
const PLAY = (() => {
  const rand = n => Math.floor(Math.random() * n), mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Deal until ok(g) says yes.
  const until = (make, ok) => { for (;;) { const g = make(); if (ok(g)) return g; } };
  // One field. v: it can be tapped. c: its color, like now, a, nb, hit, bad, dim, ghost or none.
  const cell = (text, c = '', v, label) => v === undefined ? `<div class="gc ${c}">${text}</div>` : `<button class="gc ${c}" data-v="${v}" ${label ? `aria-label="${label}"` : ''}>${text}</button>`;
  const grid = (cells, n, w = 52, c = '') => `<div class="rs ${c}" style="--n:${n};--w:${w}px">${cells.join('')}</div>`;
  const lab = s => `<p class="lab">${s}</p>`;
  return { rand, mix, until, cell, grid, lab };
})();
function ROUNDS(site, app) {
  const $ = s => app.querySelector(s), box = $('#round'), free = { title: site.title, name: 'Try it' }, guided = { ...ROUND, name: ROUND.first ? 'Feel it' : 'The clever way' };
  const list = ROUND.first ? [guided, { ...free, name: 'Use it' }] : [free, guided]; list.push({ title: 'What did you just do?', name: 'The idea in code' });
  $('#rounds').innerHTML = list.map((r, i) => `<button role="tab" id="tab${i}" aria-controls="round"><b>${i + 1}</b>${r.name}</button>`).join('');
  const tabs = [...$('#rounds').children];
  tabs.forEach((b, i) => { b.onclick = () => open(i); b.onkeydown = e => { const to = { ArrowRight: i + 1, ArrowLeft: i - 1 }[e.key]; if (tabs[to]) { open(to); tabs[to].focus(); } }; });
  function open(i, jump) {
    tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); box.setAttribute('aria-labelledby', `tab${i}`); $('#gname').textContent = list[i].title; box.onclick = null;
    const next = list[i + 1] && `<button id="onward" class="main" hidden>${i ? 'Now the idea in code' : `Round 2: ${list[1].name}`} →</button>`;
    if (i === 2) idea();
    else if (list[i].deal) play(list[i], next);
    else {
      box.innerHTML = `<p class="intro">${site.intro}</p>${site.table}<div class="gamebar"><p id="say" aria-live="polite"></p>${site.buttons}<button id="again">New game</button>${next}</div>`;
      // The free game marks "New game" as soon as it’s over. Then the way to the next round appears, too.
      const again = $('#again'), look = () => { $('#onward').hidden = !again.classList.contains('main'); };
      new MutationObserver(look).observe(again, { attributeFilter: ['class'] }); site.play(); look();
    }
    if (i < 2) $('#onward').onclick = () => open(i + 1, 1);
    if (jump) { $('#game').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); tabs[i].focus({ preventScroll: true }); }
  }
  // ---------- the guided round ----------
  function play(R, next) {
    let g, tip, help = false; const deal = () => { g = Object.assign(R.deal(), { slips: 0, moves: 0 }); tip = null; help = false; };
    box.innerHTML = `<p class="intro">${R.intro}</p><div class="table rd"></div><div class="gamebar"><p id="say" aria-live="polite"></p><span class="acts"></span><button id="help">Show me 💡</button><button id="again">New game</button>${next}</div>`;
    const draw = focus => {
      const s = R.show(g), best = s.over ? null : String(R.best(g)); $('.rd').innerHTML = s.table;
      $('#say').innerHTML = `${tip ? `<span class="${tip[0] === false ? 'slip' : tip[0] ? 'good' : ''}">${tip[1]}</span> ` : ''}${s.say}${s.over ? ` <span class="score">${g.slips ? `${KIT.s1(g.slips, 'slip')} on the way.` : 'Not a single slip!'} 🎉</span>` : ''}`;
      $('.acts').innerHTML = s.over ? '' : (s.acts || []).map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('');
      if (help && !s.over) box.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('tip', b.dataset.v === best));
      $('#help').hidden = !!s.over; $('#onward').hidden = !s.over;
      if (focus !== undefined) (s.over ? $('#onward') : [...box.querySelectorAll('[data-v]')].find(b => b.dataset.v === focus) || box.querySelector('[data-v]'))?.focus({ preventScroll: true });
    };
    box.onclick = e => { const b = e.target.closest('[data-v]'); if (!b || !box.contains(b)) return; const v = b.dataset.v, r = R.act(g, v); g.moves++; if (r[0] === false) g.slips++; else help = false; tip = r[1] ? r : null; draw(v); };
    $('#help').onclick = () => { help = true; draw(); box.querySelector('.tip')?.focus({ preventScroll: true }); }; $('#again').onclick = () => { deal(); draw(); }; deal(); draw();
  }
  // ---------- the idea in code ----------
  function idea() {
    const [q, options, right, why] = IDEA.ask, to = LESSONS.find(L => L.id === IDEA.to) || LESSONS[0];
    box.innerHTML = `<p class="intro gist">${md(IDEA.line)}</p><div class="said">${IDEA.code.map(([line, note]) => `<div${note ? ' class="on"' : ''}><code style="--in:${line.search(/\S/)}">${paintCode(line.trim())}</code>${note ? `<span>${md(note)}</span>` : ''}</div>`).join('')}</div>
      <div class="q"><p>${md(q)}</p>${options.map(o => `<button>${md(o)}</button>`).join('')}<p class="why" aria-live="polite"></p></div><div class="starts"><a class="go" href="#${to.id}">A trick that uses it: ${to.emoji} ${to.name} →</a></div>`;
    const all = [...box.querySelectorAll('.q button')];
    all.forEach((b, i) => b.onclick = () => { b.classList.add(i === right ? 'r' : 'w'); if (i === right) { all.forEach(x => x.disabled = true); box.querySelector('.why').innerHTML = md(why); } });
  }
  open(0);
}
