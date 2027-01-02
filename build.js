// Builds public/ from home/, neetcode/, book/, topics/ and practice/. Run after any change: node build.js
const fs = require('fs'), path = require('path');
// The chapters, in the suggested order. book.js has the list.
const SITES = new Function(fs.readFileSync(path.join(__dirname, 'book/book.js'), 'utf8') + '\nreturn CHAPTERS')().map(([slug, , icon, , key, count]) => ({ slug, key, icon, count }));
const swap = (text, from, to, where) => { if (text.split(from).length !== 2) throw Error(`${where}: expected once: ${from}`); return text.replace(from, () => to); };
const favicon = e => `<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>${e}</text></svg>">`;
// Every solution, with its most important line. The NeetCode ones (nc) become exercises on the practice page.
const bareCode = c => c.split('\n').map(l => l.split('¤')[0].replace(/\s+#.*$/, '').trimEnd()), codes = [], book = f => path.join(__dirname, 'book', f);
for (const { slug } of SITES) {
  const read = f => fs.readFileSync(path.join(__dirname, 'topics', slug, f), 'utf8'), { LESSONS, CLASSICS = [] } = require(path.join(__dirname, 'topics', slug, 'lessons.js'));
  const [KIT, PAGES, NOTES] = new Function(`${fs.readFileSync(book('kit.js'), 'utf8')}\n${read('classics.js')}\n${read('notes.js')}\nreturn [KIT, CLASSIC_PAGES, NOTES]`)(), clean = code => code.split('\n').map(l => l.split('¤')[0].trimEnd()).join('\n');
  for (const L of LESSONS) codes.push({ id: `${slug}/${L.id}`, n: L.lc[0], code: clean(L.code), key: NOTES[L.id][0], cost: L.cost, ...CLASSICS.some(([p]) => PAGES[p[0]] === L.id) && { nc: 1 } });
  for (const [p] of CLASSICS) { const X = PAGES[p[0]]; if (X.under) codes.push({ id: `${slug}/lc-${p[0]}`, n: p[0], code: clean(X.code), key: X.code.split('\n').findIndex(l => l.endsWith('!')), cost: X.cost, nc: 1 }); }
}
// The basics of a chapter, for beginners.
const basics = (slug, KIT) => new Function('KIT', `${fs.readFileSync(path.join(__dirname, 'topics', slug, 'basics.js'), 'utf8')}\nreturn BASICS`)(KIT);
// Every step of every animation, for practice/steps.py: it runs the codes and looks up which lines run in each step.
const stepPages = () => { const pages = [], cases = JSON.parse(fs.readFileSync(path.join(__dirname, 'practice/cases.json'), 'utf8')), split = code => code.split('\n').map(l => { const [a, b = ''] = l.split('¤'); return b.replace('!', '') ? [a, b.replace('!', '')] : [a]; });
  // The named values in a picture: number cards, chips, and the pointers under a row of cells (with their place, and with what's in the cell).
  // The panels with chips: [label, [[text, small text], …]]. steps.py compares them with the real data structures.
  const panels = h => [...h.matchAll(/<p(?: [^>]*)?>((?:(?!<\/p>)[\s\S])*)<\/p><div class="chips">([\s\S]*?)<\/div>/g)].map(m => [strip(m[1]), [...m[2].matchAll(/<span class="chip[^"]*"><b>([\s\S]*?)<\/b>(?:<i>([\s\S]*?)<\/i>)?/g)].map(c => [strip(c[1]), strip(c[2] || '')])]);
  // All the texts in the cells of a picture, in order: steps.py sees which ones changed.
  const cells = h => [...h.matchAll(/<div class="(?:cell|hill)[^"]*"[^>]*>([\s\S]*?)<\/div>/g)].map(m => strip(m[1]));
  const strip = h => h.replace(/<[^>]+>/g, '').trim(), seen = h => { const o = []; for (const m of h.matchAll(/<span>([^<]*) <b>([^<]*)<\/b><\/span>/g)) o.push(['card', m[1], m[2]]); for (const m of h.matchAll(/<b>([^<]*)<\/b><i>([^<]*)<\/i>/g)) o.push(['chip', m[1], m[2]]);
    for (const part of h.split(/<div class="(?:row|kr)[ "]/).slice(1)) { const cells = [...part.matchAll(/<div class="cell[^"]*"[^>]*>([\s\S]*?)<\/div>/g)].map(m => strip(m[1])); [...part.matchAll(/<div class="(?:ptrs|kp)[^"]*">((?:<i[^>]*>[^<]*<\/i>)*)<\/div>/g)].forEach((p, k) => { for (const i of p[1].matchAll(/<i[^>]*>([^<]*)<\/i>/g)) o.push(['pointer', i[1], k, cells[k] ?? '']); }); } return o; };
  for (const { slug } of SITES) { const read = f => fs.readFileSync(path.join(__dirname, 'topics', slug, f), 'utf8'), { LESSONS, CLASSICS = [] } = require(path.join(__dirname, 'topics', slug, 'lessons.js')), [KIT, PAGES] = new Function(`${fs.readFileSync(book('kit.js'), 'utf8')}\n${read('classics.js')}\nreturn [KIT, CLASSIC_PAGES]`)();
    const B = basics(slug, KIT), look = []; pages.push({ id: `${slug}/basics`, n: 0, kind: 'basics', code: split(B.code), test: B.test, answer: B.run((tag, head, note, ...v) => { look.push([tag, note, seen(v.join('')), panels(v.join('')), cells(v.join(''))]); }), steps: look });
    for (const L of LESSONS) { const steps = [], answer = L.run((tag, note, view = '', mem = '') => { steps.push([tag, note, seen(view + mem), panels(view + mem), cells(view + mem)]); }); pages.push({ id: `${slug}/${L.id}`, n: L.lc[0], kind: 'trick', ask: L.problem, code: split(L.code), steps, answer }); }
    for (const [p] of CLASSICS) { const X = PAGES[p[0]]; if (X.under) { const S = KIT.steps(X); pages.push({ id: `${slug}/lc-${p[0]}`, n: p[0], kind: 'nc', ask: X.ask, name: cases[p[0]]?.name, code: split(X.code), test: X.test, steps: S.map(s => [s.tag, s.note, seen(s.view), panels(s.view), cells(s.view)]), answer: S.answer }); } } }
  return pages; };
if (process.argv.includes('--steps')) { process.stdout.write(JSON.stringify(stepPages())); return; }
if (process.argv.includes('--wrong')) { process.stdout.write(JSON.stringify(SITES.flatMap(({ slug }) => { const f = path.join(__dirname, 'topics', slug, 'wrong.js'); if (!fs.existsSync(f)) return []; const [WRONG, PAGES] = new Function(`${fs.readFileSync(book('kit.js'), 'utf8')}\n${fs.readFileSync(path.join(__dirname, 'topics', slug, 'classics.js'), 'utf8')}\n${fs.readFileSync(f, 'utf8')}\nreturn [WRONG, CLASSIC_PAGES]`)(); return Object.keys(WRONG).map(n => ({ id: `${slug}/lc-${n}`, ...WRONG[n], good: bareCode(PAGES[n].code).join('\n') })); }))); return; }
if (process.argv.includes('--codes')) { process.stdout.write(JSON.stringify(codes)); return; }
const out = path.join(__dirname, 'public');
fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(path.join(__dirname, 'home'), out, { recursive: true }); fs.cpSync(path.join(__dirname, 'neetcode'), path.join(out, 'neetcode'), { recursive: true }); for (const f of ['path', 'plan']) fs.cpSync(path.join(__dirname, f), path.join(out, f), { recursive: true });
// The shared look goes next to the home page and into every topic, so each topic also works by itself.
const BOOK = ['book.css', 'path.js', 'book.js', 'motion.js', 'kit.js', 'shapes.js', 'rounds.js'], CHAPTER_ONLY = ['kit.js', 'rounds.js'];
for (const f of BOOK) for (const to of [out, ...SITES.map(s => path.join(__dirname, 'topics', s.slug))]) if (to !== out || !CHAPTER_ONLY.includes(f)) fs.copyFileSync(book(f), path.join(to, f));
// The pictures made of blocks only go to the chapters that load them.
const BLOCKY = SITES.map(s => s.slug).filter(s => fs.readFileSync(path.join(__dirname, 'topics', s, 'index.html'), 'utf8').includes('blocks.js'));
fs.copyFileSync(book('blocks.js'), path.join(out, 'blocks.js')); // the home page has one, too
for (const s of BLOCKY) fs.copyFileSync(book('blocks.js'), path.join(__dirname, 'topics', s, 'blocks.js'));
// heads.txt has a short headline for every step: "tag: Headline", or "tag ~ words in the step's text: Headline". The first match counts.
function heads(slug, LESSONS, KIT, PAGES) {
  const H = {}, used = new Set(), wrong = []; let list;
  for (const line of fs.readFileSync(path.join(__dirname, 'topics', slug, 'heads.txt'), 'utf8').split('\n').filter(Boolean)) {
    if (line[0] === '#') { list = H[line.slice(1)] = []; continue; }
    const [, tag, words, head] = line.match(/^(\S+?)(?: ~ (.+?))?: (.+)$/); list.push(words ? [tag, head, words] : [tag, head]);
  }
  const check = (id, steps) => steps.forEach(([tag, note]) => { const x = H[id]?.find(([t, , w]) => t === tag && (!w || note.replace(/\*\*|`/g, '').includes(w))); x ? used.add(x) : wrong.push(`no headline: ${id}, ${tag}: ${note}`); });
  for (const L of LESSONS) { const steps = []; L.run((tag, note) => steps.push([tag, note])); check(L.id, steps); }
  for (const n in PAGES) if (PAGES[n].under) check('lc-' + n, KIT.steps(PAGES[n]).map(s => [s.tag, s.note]));
  for (const id in H) for (const x of H[id]) if (!used.has(x)) wrong.push(`never used: ${id}, ${x}`);
  if (wrong.length) throw Error(`topics/${slug}/heads.txt\n${wrong.join('\n')}`);
  return `// Made by build.js from heads.txt, steps.json, shapes.json and examples.json.\nconst HEADS = ${JSON.stringify(H)};\nconst RAN = ${JSON.stringify(ran[slug])};\nconst INSIDE = ${JSON.stringify(boxes[slug] || {})};\nconst EXAMPLES = ${JSON.stringify(egs[slug])};\n`;
}
// steps.json: which lines really run in each step. steps.py recorded it, so it must belong to the codes and steps as they are now.
const RAN = JSON.parse(fs.readFileSync(path.join(__dirname, 'practice/steps.json'), 'utf8')), sha = s => require('crypto').createHash('sha1').update(s).digest('hex').slice(0, 10), ran = {};
if (!process.env.WIP) { const pages = stepPages(), old = pages.filter(d => RAN[d.id]?.sum !== sha(JSON.stringify([d.code, d.steps.map(s => s.slice(0, 2))]))).map(d => d.id);
  if (old.length || pages.length !== Object.keys(RAN).length) throw Error(`steps.json is old for ${old.slice(0, 5).join(', ') || 'a page that is gone'}. Run: python3 practice/steps.py`); }
// shapes.json: what's inside of the heaps, stacks, queues, dictionaries and sets after each step. steps.py writes it, too.
const BOXES = JSON.parse(fs.readFileSync(path.join(__dirname, 'practice/shapes.json'), 'utf8')), boxes = {};
for (const id in BOXES) { const [slug, page] = id.split('/'); if (!process.env.WIP && BOXES[id].sum !== RAN[id]?.sum) throw Error(`shapes.json is old for ${id}. Run: python3 practice/steps.py`); const { sum, ...rest } = BOXES[id]; (boxes[slug] ||= {})[page] = rest; }
{ let at; const want = new Set(); for (const l of fs.readFileSync(path.join(__dirname, 'practice/shapes.txt'), 'utf8').split('\n')) if (l.startsWith('## ')) at = l.slice(3).trim(); else if (l && l[0] !== '#') want.add(`${at}/${l.split(' |')[0].trim()}`); if ([...want].sort().join() !== Object.keys(BOXES).filter(id => BOXES[id].list).sort().join()) throw Error('shapes.txt has changed. Run: python3 practice/steps.py'); }
// examples.json: input, output and explanation of each question. examples.py ran the code for it.
const EG = JSON.parse(fs.readFileSync(path.join(__dirname, 'practice/examples.json'), 'utf8')), egs = {};
if (!process.env.WIP) { const calls = {}; let slug = ''; for (const l of fs.readFileSync(path.join(__dirname, 'practice/calls.txt'), 'utf8').split('\n')) { if (l.startsWith('## ')) slug = l.slice(3); else if (l && l[0] !== '#') { const [page, call] = l.split('|').map(w => w.trim()); calls[`${slug}/${page}`] = call; } }
  const pages = stepPages().filter(d => d.kind !== 'basics'), old = pages.filter(d => EG[d.id]?.sum !== sha(JSON.stringify([d.code.map(l => l[0]), calls[d.id] || d.test]))).map(d => d.id);
  if (old.length || pages.length !== Object.keys(EG).length) throw Error(`examples.json is old for ${old.slice(0, 5).join(', ') || 'a page that is gone'}. Run: python3 practice/examples.py`); }
for (const id in EG) { const [slug, page] = id.split('/'), x = EG[id]; (egs[slug] ||= {})[page] = [x.in, x.out, x.why]; }
for (const id in RAN) { const [slug, page] = id.split('/'); (ran[slug] ||= {})[page] = RAN[id].on.map((on, i) => `${on}|${RAN[id].via[i]}`); }
// The explainer videos: lc-36-valid-sudoku belongs to the page of problem 36. GitHub Pages serves them from the repository leetrick-videos. Only the posters are here. videos.py makes both, and videos.json.
const { at: VIDEOS_AT, films: FILMS } = JSON.parse(fs.readFileSync(path.join(__dirname, 'videos/videos.json'), 'utf8')), films = Object.keys(FILMS), shown = new Set();
{ const film = f => path.join(__dirname, 'videos', f), here = fs.readdirSync(film('')).filter(f => f.endsWith('.mp4')).map(f => f.slice(0, -4));
  const old = [...here.filter(f => FILMS[f]?.bytes !== fs.statSync(film(f + '.mp4')).size), ...films.filter(f => !fs.existsSync(film(f + '.jpg')))];
  if (old.length) throw Error(`videos/: a new video or no poster: ${old.join(', ')}. Run: python3 practice/videos.py`);
  fs.mkdirSync(path.join(out, 'videos')); for (const f of films) fs.copyFileSync(film(f + '.jpg'), path.join(out, 'videos', f + '.jpg')); }
const tricks = [], classics = [], texts = {};
for (const s of SITES) {
  const from = path.join(__dirname, 'topics', s.slug), to = path.join(out, s.slug), read = f => fs.readFileSync(path.join(from, f), 'utf8');
  fs.mkdirSync(to);
  let html = read('index.html');
  html = swap(html, '<meta name="claude:search"', '<meta name="description"', s.slug);
  html = swap(html, '<style>', favicon(s.icon) + '\n<style>', s.slug);
  // Tells book.js where the map is, so it adds the top bar and the other chapters.
  html = swap(html, '<script src="lessons.js">', '<script>window.LEETRICK_HUB = "../"</script><script src="lessons.js">', s.slug);
  if (!read('app.js').includes(`key: '${s.key}'`)) throw Error(s.slug + ': progress key changed');
  fs.writeFileSync(path.join(to, 'index.html'), html);
  for (const f of ['app.js', 'game.js', 'lessons.js', 'notes.js', 'classics.js', 'basics.js', ...BOOK, ...(BLOCKY.includes(s.slug) ? ['blocks.js', 'stories.js'] : []), ...['wrong.js', 'build.js'].filter(f => fs.existsSync(path.join(from, f)))]) fs.copyFileSync(path.join(from, f), path.join(to, f));
  const { LESSONS, CLASSICS = [] } = require(path.join(from, 'lessons.js'));
  const [KIT, PAGES] = new Function(`${fs.readFileSync(book('kit.js'), 'utf8')}\n${read('classics.js')}\nreturn [KIT, CLASSIC_PAGES]`)();
  // The wrong ways: the same code as the better way, except for the lines with the mistake (and comments), and one text for every step of the story.
  if (fs.existsSync(path.join(from, 'wrong.js'))) { const [WRONG, STORIES, tell] = new Function(`${fs.readFileSync(book('blocks.js'), 'utf8')}\n${read('stories.js').replace(/^if \(typeof module.*$/m, '')}\n${read('wrong.js')}\nreturn [WRONG, STORIES, BLOCKS.tell]`)();
    for (const n in WRONG) { const W = WRONG[n], bugs = [W.bug].flat(), good = bareCode(PAGES[n].code), wrong = bareCode(W.code), off = wrong.flatMap((l, i) => l === good[i] ? [] : [i]), T = tell(STORIES[`lc-${n}/wrong`], false).steps.length;
      const same = W.moved ? good.includes(wrong[W.bug]) && good.filter(l => l !== wrong[W.bug]).join('\n') === wrong.filter((_, i) => i !== W.bug).join('\n') : off.join() === bugs.join(); if (!same || [W.ran, W.said, W.steps].some(l => l.length !== T)) throw Error(`${s.slug}/wrong.js: ${n} doesn’t fit its better way (lines ${off}, ${T} steps)`); } }
  // Build it: together, the items have every move of the story and every line of the code. A line has to be one that its move runs.
  if (fs.existsSync(path.join(from, 'build.js'))) { const [BUILD, STORIES, tell] = new Function('md', `${fs.readFileSync(book('blocks.js'), 'utf8')}\n${read('stories.js').replace(/^if \(typeof module.*$/m, '')}\n${read('build.js')}\nreturn [BUILD, STORIES, BLOCKS.tell]`)(x => x);
    for (const n in BUILD) { const code = bareCode(PAGES[n].code), moves = tell(STORIES[`lc-${n}/build`], false).steps.flat(), { items, tip, names } = BUILD[n], got = items.flatMap(x => [...x.watch ? [] : [x.line], ...x.with || [], ...x.after || [], ...x.also || []]).sort((a, b) => a - b).join(); let m = 0;
      // quiet: a line without a move of its own
      const fits = x => { const at = m; m += x.quiet ? 0 : x.watch || 1; return x.ask && x.more && (x.watch || x.yes && x.wrong.length === 2 && x.wrong.every(w => w[1] && w[0] !== code[x.line].trim()) && (x.quiet || x.say && moves[at]?.lines.includes(x.line))); };
      const off = items.findIndex(x => !fits(x)); if (off >= 0 || !tip || !names || m !== moves.length || got !== code.map((_, i) => i).slice(1).join()) throw Error(`${s.slug}/build.js: ${n} doesn’t fit its code or its story (item ${off}, ${m} of ${moves.length} moves, lines ${got})`); } }
  // Page → its video: the name, how long it is, and the size of the picture.
  const VIDEOS = {}; for (const f of films) { const n = +f.match(/^lc-(\d+)-/)?.[1]; if (!CLASSICS.some(([p]) => p[0] === n)) continue; const id = PAGES[n].under ? `lc-${n}` : PAGES[n]; if (VIDEOS[id]) throw Error(`videos/: two videos for problem ${n}`); VIDEOS[id] = [f, FILMS[f].seconds, FILMS[f].width, FILMS[f].height]; shown.add(f); }
  for (const dir of [from, to]) fs.writeFileSync(path.join(dir, 'heads.js'), heads(s.slug, LESSONS, KIT, PAGES) + (Object.keys(VIDEOS).length ? `const VIDEOS = ${JSON.stringify(VIDEOS)}, VIDEOS_AT = ${JSON.stringify(VIDEOS_AT)};\n` : ''));
  if (LESSONS.length !== s.count || LESSONS.some(L => L.quiz.length !== 2 || L.id.startsWith('lc-'))) throw Error(`${s.slug}: book.js counts ${s.count} tricks with two exercises each`);
  { const B = basics(s.slug, KIT), said = md => (md.match(/`/g) || []).length % 2 || (md.match(/\*\*/g) || []).length % 2; B.run((tag, head, note) => { if (!head || !note || said(note)) throw Error(`${s.slug}/basics.js: ${head || note}`); });
    if (B.quiz.length !== 2 || B.quiz.some(q => !q[1][q[2]] || !q[3]) || B.ops.some(o => o.length !== 3) || [B.ask, B.trap].some(said) || B.first.length !== 3 || B.first.some(n => !CLASSICS.some(([p]) => p[0] === n))) throw Error(`${s.slug}/basics.js: something is missing`); }
  for (const [p, tip] of CLASSICS) { const X = PAGES[p[0]]; if (!X) throw Error(`${s.slug}: no page for ${p[0]}`); if (!LESSONS.some(L => L.id === (X.under || X))) throw Error(`${s.slug}: ${p[0]} is under an unknown trick`);
    classics.push({ site: s.slug, emoji: '🔥', name: p[1], clue: tip.replace(/\*\*/g, ''), lc: p.slice(0, 4), id: X.under ? `lc-${p[0]}` : X });
    if (X.under) texts[`${s.slug}/lc-${p[0]}`] = { ask: X.ask, why: tip, lc: p.slice(0, 4), nc: 1 }; }
  for (const L of LESSONS) {
    texts[`${s.slug}/${L.id}`] = { ask: L.problem, why: L.idea[0], lc: L.lc.slice(0, 4), trick: L.name, nc: CLASSICS.some(([p]) => PAGES[p[0]] === L.id) ? 1 : 0 };
    tricks.push({ site: s.slug, id: L.id, emoji: L.emoji, name: L.name, clue: L.signal, lc: L.lc.slice(0, 4), quiz: L.quiz.length, more: L.practice.map(p => [p[0], p[1]]) });
  }
}
{ const lost = films.filter(f => !shown.has(f)); if (lost.length) throw Error(`videos/: no lesson for ${lost.join(', ')}. The name begins with the number of a NeetCode problem, like lc-36-`); }
// The must-know path: every stop is a real trick, and nothing is there twice.
{ const [STOPS, RARE] = new Function(fs.readFileSync(book('path.js'), 'utf8') + '\nreturn [STOPS, RARE]')(), all = [...STOPS.map(s => `${s.site}/${s.id}`), ...Object.entries(RARE).flatMap(([s, ids]) => ids.split(' ').map(id => `${s}/${id}`))];
  const wrong = all.filter((x, i) => !tricks.some(t => `${t.site}/${t.id}` === x) || all.indexOf(x) !== i); if (wrong.length || STOPS.length !== 60 || Object.keys(RARE).length !== SITES.length) throw Error(`path.js: ${STOPS.length} stops, and check ${wrong.join(', ')}`);
  console.log(`path: ${STOPS.length} must-know, ${tricks.length - all.length} good to know, ${all.length - STOPS.length} rare`);
  // The chapters only know their own tricks, so the names of all the stops come along, and the NeetCode 150 in the order of the list.
  const names = STOPS.map(s => { const t = tricks.find(t => t.site === s.site && t.id === s.id); return `${t.emoji} ${t.name}`; });
  for (const dir of [out, ...SITES.flatMap(s => [path.join(__dirname, 'topics', s.slug), path.join(out, s.slug)])]) fs.appendFileSync(path.join(dir, 'path.js'), `// Added by build.js.\nconst STOP_NAMES = ${JSON.stringify(names)};\nconst PROBLEMS = ${JSON.stringify(classics.map(c => [c.site, c.id, c.name, c.lc[0]]))};\n`); }
fs.writeFileSync(path.join(out, 'tricks.js'), `// Made by build.js from the chapters.\nconst INDEX = ${JSON.stringify({ tricks, classics })};\n`);
// The practice page asks for the pattern of a problem. bank.txt has the answers, the texts come from the chapters.
const from = path.join(__dirname, 'practice'), to = path.join(out, 'practice'), { PATTERNS, PAIRS } = new Function(['patterns', 'pairs'].map(f => fs.readFileSync(path.join(from, f + '.js'), 'utf8')).join('\n') + '\nreturn { PATTERNS, PAIRS }')();
const questions = [], twists = [], clues = [], wrong = []; let slug = '';
const rows = f => fs.readFileSync(path.join(from, f), 'utf8').split('\n').filter(l => l && l[0] !== '#');
for (const line of fs.readFileSync(path.join(from, 'bank.txt'), 'utf8').split('\n')) {
  if (line.startsWith('## ')) slug = line.slice(3); if (!line || line[0] === '#') continue;
  const [left, hit, why] = line.split(' | '), [page, pat, ...no] = left.split(' '), id = `${slug}/${/^\d+$/.test(page) ? 'lc-' : ''}${page}`, T = texts[id], bad = m => wrong.push(`bank.txt: ${m}: ${line}`);
  if (!T) { bad('no such page'); continue; } if (no.length !== 3 || new Set([pat, ...no]).size !== 4 || ![pat, ...no].every(k => PATTERNS[k])) bad('needs four different patterns');
  const ask = T.ask.replace(/\s+/g, ' ').split(/(?<=[.?!]) (?=[A-Z])/).filter(s => !/picture|(are|is) below|^Under each/.test(s)).join(' '); // there's no picture on the practice page
  if (!ask.replace(/\*\*|`/g, '').includes(hit)) bad('these words are not in the text');
  questions.push({ id, ...T, ask, pat, no, hit, why: why || T.why });
}
// twists.txt: the same problem with one small change. clues.txt: the cards of the speed round.
for (const line of rows('twists.txt')) {
  const [title, text, pats, why, pages = ''] = line.split(' | '), [was, now, ...no] = pats.split(' '), see = pages.split(' ').filter(Boolean), lc = title.match(/^(\d+)\. (.+)$/);
  if (!lc || !/\[.+? → .+?\]/.test(text) || no.length !== 2 || ![was, now, ...no].every(k => PATTERNS[k]) || no.includes(was) || no.includes(now)) wrong.push('twists.txt: ' + line);
  for (const id of see) { const q = questions.find(q => q.id === id); if (!q || ![was, now].includes(q.pat)) wrong.push(`twists.txt: ${id} has another pattern: ${line}`); }
  twists.push({ n: +lc[1], text, was, now, no, why, see });
}
for (const line of rows('clues.txt')) { const [say, pats] = line.split(' | '), o = pats.split(' '); if (new Set(o).size !== 4 || !o.every(k => PATTERNS[k])) wrong.push('clues.txt: ' + line); clues.push([say, ...o]); }
for (const k in PATTERNS) if (!clues.some(c => c[1] === k)) wrong.push('clues.txt: no card for ' + k);
// slow.txt: problems with limits, and code. The first idea must be fast enough, the others must be clearly too slow.
const STEPS = new Function(fs.readFileSync(path.join(from, 'slow.js'), 'utf8') + '\nreturn STEPS')(), ideas = [], snips = [], [slowIdeas, slowCode] = fs.readFileSync(path.join(from, 'slow.txt'), 'utf8').split('\n## code\n');
for (const line of slowIdeas.split('\n').filter(l => l && l[0] !== '#')) {
  const [pat, ask, lim, a, b, c, why, ...more] = line.split(' | '), three = [a, b, c].map(x => x.split(' ~ ')), v = STEPS.limits(lim), [x, ...y] = three.map(t => STEPS.count(t[1], v));
  if (!PATTERNS[pat] || !why || more.length || three.some(t => t.length !== 2) || !STEPS.fits(x) || !y.every(STEPS.late)) wrong.push(`slow.txt: ${[x, ...y].map(STEPS.say).join(', ')}: ${line}`); ideas.push({ pat, ask, lim, ideas: three, why });
}
for (const part of slowCode.trim().split('\n\n')) {
  const [top, ...code] = part.split('\n'), [ok, lim, cost, why, fix, ...more] = top.split(' | '), x = STEPS.count(cost, STEPS.limits(lim));
  if (!why || more.length || !['yes', 'no'].includes(ok) || !(ok === 'yes' ? STEPS.fits(x) && !fix : STEPS.late(x) && fix)) wrong.push(`slow.txt: ${STEPS.say(x)}: ${top}`); snips.push({ ok: +(ok === 'yes'), lim, cost, why, ...fix && { fix }, code });
}
// limits.txt: how large the input of each NeetCode problem can be. Our solution must be fast enough for it.
const LIMIT = Object.fromEntries(rows('limits.txt').map(line => { const [n, t, c, w, ...more] = line.split(' | '), two = w?.split(' ~ '), lim = c.startsWith('= ') ? { t, x: c.slice(2) } : { t, c, ...w && { w: two } };
  if (more.length || two && two.length !== 2 || lim.x && w || !lim.x && !STEPS.fits(STEPS.count(c, STEPS.read(t))) || two && STEPS.count(two[1], STEPS.read(t)) <= STEPS.count(c, STEPS.read(t))) wrong.push('limits.txt: ' + line); return [n, lim]; }));
// words.txt: the cards for difficult words.
const curly = t => t.split(/(`[^`]*`)/).map((x, i) => i % 2 ? x : x.replace(/(\w)'/g, '$1’')).join('');
const WORDS = fs.readFileSync(book('words.txt'), 'utf8').split(/^# /m).slice(1).map(b => { const [names, ...rest] = b.trim().split('\n'), eg = rest.find(l => l.startsWith('> ')), says = rest.filter(l => l !== eg).join(' ').trim(), [forms, only] = names.split(' @ '), where = only?.split(' '); if (!eg || !says || rest.length !== 2 || where?.some(c => !SITES.some(s => s.slug === c))) throw Error(`words.txt: ${names}`); return [forms.split(' | '), curly(says), curly(eg.slice(2)), where]; });
const wordsFor = slug => WORDS.filter(([,,, where]) => !where || where.includes(slug)).map(w => w.slice(0, 3));
// explain.txt: the long explanation of every page, before its animation. # id, then paragraphs, "1. " steps, "- " points, "| " a small sketch, and the headings @try, @why, @code and @other (the same idea with another picture).
// "1. [2.1 3.2] text": a tap on this line plays move 1 of step 2 and move 2 of step 3 in the picture.
// Every sum in it has to be right, and no page of the chapter may be missing.
const calc = said => { const [left, right] = said.split('='), run = s => Function(`return ${s.replace(/,/g, '').replace(/−/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/--/g, '+')}`)(); return Math.abs(run(left) - run(right)) < 1e-9; };
function movesOf(slug) { // how many moves each step of a page has
  const at = f => path.join(__dirname, 'topics', slug, f), plain = id => RAN[`${slug}/${id}`]?.on.map(() => 1); if (!fs.existsSync(at('stories.js'))) return new Proxy({}, { get: (_, id) => plain(id) }); // without moving blocks, a step is one move
  const [STORIES, tell] = new Function(`${fs.readFileSync(path.join(__dirname, 'book/blocks.js'), 'utf8')}\n${fs.readFileSync(at('stories.js'), 'utf8').replace(/^if \(typeof module.*$/m, '')}\nreturn [STORIES, BLOCKS.tell]`)();
  return new Proxy({}, { get: (_, id) => STORIES[id] ? tell(STORIES[id], false).steps.map(s => s.length) : plain(id) });
}
function explained(slug) {
  const moves = movesOf(slug);
  const file = path.join(__dirname, 'topics', slug, 'explain.txt'), out = {}, off = []; if (!fs.existsSync(file)) return out;
  const KINDS = [['ol', /^\d+\. /], ['ul', /^- /], ['pic', /^\| ?/]]; let id;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue; if (line.startsWith('# ')) { id = line.slice(2).trim(); if (out[id]) off.push(`${id} is there twice`); out[id] = []; continue; }
    if (line[0] === '@') { const h = line.slice(1).trim(); if (!['try', 'why', 'code', 'other'].includes(h)) off.push(`${id}: ${line}`); out[id].push(['h', h]); continue; }
    const [kind, mark] = KINDS.find(([, m]) => m.test(line)) || ['p'], last = out[id].at(-1); if (kind === 'p') out[id].push(['p', line.trim()]); else if (last?.[0] === kind) last[1].push(line.replace(mark, '')); else out[id].push([kind, [line.replace(mark, '')]]);
  }
  for (const k in out) for (const [kind, x] of out[k]) if (kind === 'ol') x.forEach((t, i) => { const [, at] = t.match(/^\[([\d. ]+)\] /) || []; if (!at) return;
    const list = at.split(' ').map(m => m.split('.').map(Number)), have = moves[k]; if (!have || list.some(([s, m]) => !(m >= 1 && m <= have[s - 1]))) off.push(`${k}: no such move in [${at}]`); x[i] = [t.slice(at.length + 3), list.map(([s, m]) => [s - 1, m - 1])]; });
  const all = ['basics', ...Object.keys(texts).filter(k => k.startsWith(slug + '/')).map(k => k.split('/')[1])];
  for (const k of all) if (!out[k]) off.push(`${k} is missing`); for (const k in out) if (!all.includes(k)) off.push(`${k} isn’t a page`);
  for (const k in out) { const text = L => L.flatMap(([h, x]) => h === 'h' ? [] : h === 'ol' ? x.map(t => Array.isArray(t) ? t[0] : t) : x), other = out[k].findIndex(([h, x]) => h === 'h' && x === 'other'), lines = text(out[k]), said = lines.join('\n'), words = text(other < 0 ? out[k] : out[k].slice(0, other)).join('\n').split(/\s+/).length, heads = out[k].filter(([h]) => h === 'h').map(x => x[1]);
    if (!heads.includes('try') || !heads.includes('why') || words < 80 || words > 380) off.push(`${k}: ${words} words, ${heads}`);
    for (const l of lines) { if ((l.match(/`/g) || []).length % 2 || (l.match(/\*\*/g) || []).length % 2) off.push(`${k}: open mark in ${l}`); if (/[a-z]['"][a-z]/.test(l.replace(/`[^`]*`/g, '')) && !l.includes('|')) off.push(`${k}: straight quote in ${l}`); }
    for (const [sum] of said.replace(/\*\*|`/g, '').matchAll(/(?<![\w.^)\]] ?[+−×·÷/-] ?|[\w.^])[−-]?\d[\d,]*(?:\.\d+)?(?: [+−×·÷/-] [−-]?\d[\d,]*(?:\.\d+)?)+ = [−-]?\d+(?:,\d{3})*(?:\.\d+)?(?! ?[\w^]| [+−×·÷/])/g)) if (!calc(sum)) off.push(`${k}: ${sum}`); }
  if (off.length) throw Error(`${slug}/explain.txt:\n` + off.join('\n')); return out;
}
// cost.txt: the time and the space of every NeetCode problem. # id, then "= time | space", "? what the letters mean", "> a line of the code (its beginning) | how often | why", and paragraphs. Then @counted (a note on the counted steps, if they look odd), @space, @hidden (easy to miss), and @say (one good answer for the interview).
// Every line has to be in the code of the page, every sum has to be right, and no NeetCode problem may be missing.
function costsOf(slug) {
  const out = {}, off = []; let id, at;
  for (const line of fs.readFileSync(path.join(__dirname, 'topics', slug, 'cost.txt'), 'utf8').split('\n').filter(l => l.trim())) {
    if (line.startsWith('# ')) { id = line.slice(2); if (out[id]) off.push(`${id} is there twice`); out[id] = { rows: [], time: [], counted: [], space: [], hidden: [], say: [] }; at = 'time'; continue; }
    const X = out[id], code = codes.find(c => c.nc && c.id === `${slug}/${id}`)?.code.split('\n').map(l => l.trim()); if (!code) { off.push(`${id} isn’t a NeetCode problem`); continue; }
    if (line[0] === '@') { at = line.slice(1); if (!['counted', 'space', 'hidden', 'say'].includes(at)) off.push(`${id}: ${line}`); } else if (line.startsWith('= ')) { X.is = line.slice(2).split(' | '); if (X.is.length !== 2 || X.is.some(t => !t.includes('O('))) off.push(`${id}: ${line}`); } else if (line.startsWith('? ')) X.names = curly(line.slice(2));
    else if (line.startsWith('> ')) { const all = line.slice(2).split(' | '), why = all.pop(), often = all.pop(), head = all.join(' | '), hits = code.filter(l => l.startsWith(head)); // there can be a | in the code
      if (!head || at !== 'time' || new Set(hits).size !== 1 || often.length > 24) off.push(`${id}: ${hits.length} lines begin with ${head}`); else X.rows.push([hits[0].replace(/\s+#.*$/, ''), often, curly(why)]); }
    else X[at].push(curly(line));
  }
  for (const c of codes) if (c.nc && c.id.startsWith(slug + '/') && !out[c.id.slice(slug.length + 1)]) off.push(`${c.id} is missing`);
  for (const k in out) { const X = out[k], said = [X.names, ...X.rows.map(r => r[2]), ...X.time, ...X.counted, ...X.space, ...X.hidden, ...X.say].join('\n');
    if (!X.is || !X.names || X.rows.length < 1 || X.rows.length > 4 || !X.time.length || X.space.length !== 1 || X.counted.length > 1 || X.hidden.length > 1 || X.say.length !== 1 || /—|"/.test(said.replace(/`[^`]*`/g, '')) || (said.match(/`/g) || []).length % 2 || (said.match(/\*\*/g) || []).length % 2) off.push(`${k}: ${X.rows.length} rows, ${X.time.length} ${X.space.length} ${X.say.length}`);
    for (const [sum] of said.replace(/\*\*|`/g, '').matchAll(/(?<![\w.^)\]] ?[+−×·÷/-] ?|[\w.^])[−-]?\d[\d,]*(?:\.\d+)?(?: [+−×·÷/-] [−-]?\d[\d,]*(?:\.\d+)?)+ = [−-]?\d+(?:,\d{3})*(?:\.\d+)?(?![\w,.]*[\w^]| [+−×·÷/])/g)) if (!calc(sum)) off.push(`${k}: ${sum}`); }
  if (off.length) throw Error(`${slug}/cost.txt:\n` + off.join('\n')); return out;
}
// simple.txt: the simple way of each NeetCode problem. SIMPLE[n] = [how it works, what it wastes, its cost, what the solution costs here], or just [why there's none].
const SIMPLE = Object.fromEntries(rows('simple.txt').map(line => { const [n, way, waste, ...more] = line.split(' | '), lim = LIMIT[n], alone = way.startsWith('= '); if (!lim || more.length || alone === !!waste || alone && lim.w) wrong.push('simple.txt: ' + line);
  if (alone || !lim?.w) return [n, alone ? [way.slice(2)] : [way, waste]];
  const v = STEPS.read(lim.t), [y, x] = [lim.w[1], lim.c].map(c => STEPS.count(c, v)), steps = x => `${x >= 1e300 ? '' : 'up to '}${STEPS.say(x < 1000 ? x : +x.toPrecision(2))} steps`, time = STEPS.time(y);
  return [n, [way, waste, [`O(${lim.w[1]})`, `With ${lim.t}, that’s ${steps(y)}.`, STEPS.fits(y) ? 'That’s fast enough here. But can you do better?' : `It takes ${/^(longer|thousands|millions)/.test(time) ? time : 'about ' + time}, so it’s ${y < 2e8 ? 'risky' : 'too slow'}.`, STEPS.fits(y) ? 1 : 0], `Here, that’s ${steps(x)}${STEPS.say(y) === STEPS.say(x) ? '' : ` instead of ${y >= 1e300 ? STEPS.say(y) : STEPS.say(y < 1000 ? y : +y.toPrecision(2))}`}.`]]; }));
for (const n in LIMIT) if (!SIMPLE[n]) wrong.push('simple.txt: nothing for ' + n);
for (const q of questions) if (q.nc && !(q.lim = LIMIT[q.lc[0]])) wrong.push('limits.txt: nothing for ' + q.lc[0]);
if (wrong.length) throw Error(wrong.join('\n'));
PAIRS.forEach(p => p.slice(0, 2).forEach((x, i, two) => { const pat = x => typeof x === 'string' ? questions.find(q => q.id === x.replace(/\/(?=\d+$)/, '/lc-'))?.pat : x.pat; if (!PATTERNS[pat(x)] || pat(two[0]) === pat(two[1])) throw Error('pairs.js: ' + JSON.stringify(two)); }));
// skeletons.txt: the code of each pattern, with ‹gaps›.
const skeletons = {};
for (const part of fs.readFileSync(path.join(from, 'skeletons.txt'), 'utf8').split(/^## /m).slice(1)) { const [top, ...code] = part.trimEnd().split('\n'), [k, tip] = top.split(' | '); skeletons[k] = [tip, code.join('\n')]; }
// say.txt: a good spoken answer for each pattern, with one of its problems.
const says = {};
for (const line of rows('say.txt')) { const [k, n, ...told] = line.split(' | '), q = questions.find(q => q.lc[0] === +n && q.pat === k), words = told.join(' ').split(/\s+/).length; if (!q || says[k] || told.length !== 3 || told.some(t => !/[.?]$/.test(t)) || !told[2].includes('O(') || words < 65 || words > 105) throw Error(`say.txt, ${words} words: ${line}`); says[k] = [q.id, ...told]; }
for (const k in PATTERNS) if (!says[k]) throw Error('say.txt: nothing for ' + k);
for (const k in PATTERNS) if (!skeletons[k]) throw Error('skeletons.txt: nothing for ' + k);
// The code exercises. exercises.py checked them by running the code, so they must belong to the solutions as they are now.
const EX = JSON.parse(fs.readFileSync(path.join(from, 'exercises.json'), 'utf8')), CODE = {}, sum = s => require('crypto').createHash('sha1').update(s).digest('hex').slice(0, 10);
const LISTS = 'The nodes of a list have `val` and `next`, and `ListNode(val)` makes a new one. In the tests, a list looks like this: [1, 2, 3].', TREES = 'The nodes of a tree have `val`, `left` and `right`, and `TreeNode(val)` makes a new one. In the tests, a tree is written floor by floor, and `None` means that nobody is there.', CHANGE = 'Change the grid itself. You don’t have to return it.';
const GIVEN = { 143: LISTS + ' Change the list itself. You don’t have to return it.', 141: LISTS + ' The second value says at which place the loop begins, but your function only gets the list.', 138: 'The nodes have `val`, `next` and `random`, and `Node(val)` makes a new one. In the tests, each node is written as [value, place of the random node].', 133: 'The nodes have `val` and `neighbors`, and `Node(val)` makes a new one. In the tests, there’s a list of neighbors for each node.',
  146: 'You can use `Node(key, val)`. It has `key`, `val`, `prev` and `next`.', 235: TREES + ' p and q are nodes, too.', 105: TREES, 297: TREES, 212: 'You may change the board while you search.' };
for (const n of [206, 19, 21, 2, 25, 23]) GIVEN[n] = LISTS; for (const n of [226, 104, 543, 110, 100, 572, 102, 199, 1448, 98, 230, 124]) GIVEN[n] = TREES; for (const n of [286, 130, 48, 73]) GIVEN[n] = CHANGE;
const pageOf = Object.fromEntries(stepPages().filter(d => d.kind === 'trick').map(d => [d.n, d.id])), egOf = (id, n) => { const e = EG[id] || EG[pageOf[n]]; if (!e) throw Error('no example for ' + id); return [e.in, e.out, e.why]; }; // two problems have a trick as their page
for (const { id, n, code, cost, nc } of codes) { if (!nc) continue;
  const X = EX[id], lines = code.split('\n'); if (!X || X.sum !== sum(code)) throw Error(`exercises.json is old for ${id}. Run: python3 practice/exercises.py`);
  // What stands there when you begin: the head of the function, or of the class and its methods.
  const cls = lines.findIndex(l => /^class /.test(l)), want = n === 271 ? ['encode', 'decode'] : n === 297 ? ['serialize', 'deserialize'] : [X.name];
  const start = (cls >= 0 ? [lines[cls], ...lines.slice(cls).filter(l => /^    def /.test(l)).map(l => l.replace(/:.*$/, ':') + '\n        pass\n')] : want.map(w => { const l = lines.find(l => l.startsWith(`def ${w}(`)); if (!l) throw Error(`${id}: no def ${w}`); return l.replace(/\):.*$/, '):') + '\n    ' + (want.length > 1 ? 'pass\n' : ''); })).join('\n');
  CODE[id] = { n, name: X.name, code: lines, key: X.key, wrong: X.wrong, parts: X.parts, cases: X.cases, cost, start, ...cls >= 0 && { ops: 1 }, ...GIVEN[n] && { given: GIVEN[n] }, eg: egOf(id, n) };
}
// hints.txt: the hints of the code practice. A question, the plan in steps, and the idea if the one from the lesson doesn't fit.
for (const line of rows('hints.txt')) { const [n, ask, plan = '', idea, ...more] = line.split(' | '), c = Object.values(CODE).find(c => c.n === +n), steps = plan.split(' ‖ '); if (!c || c.hint || more.length || !ask.includes('?') || steps.length < 3 || steps.length > 6) throw Error('hints.txt: ' + line); c.hint = [ask, steps, ...idea ? [idea] : []]; }
for (const id in CODE) if (!CODE[id].hint) throw Error('hints.txt: nothing for ' + id);
// mock.txt: what the interviewer asks about each of the problems.
const TESTS = JSON.parse(fs.readFileSync(path.join(from, 'tests.json'), 'utf8'));
const MOCK = fs.readFileSync(path.join(from, 'mock.txt'), 'utf8').split(/\n(?=\d+\n)/).slice(1).map(part => {
  const [n, ...L] = part.trim().split('\n'), id = Object.keys(CODE).find(id => CODE[id].n === +n), own = L.findIndex(l => /^e!? /.test(l)), mine = own >= 0 ? L.splice(own, 1)[0] : '', get = c => L.filter(l => l[0] === c).map(l => l.slice(2)); if (!id || L.map(l => l[0]).join('') !== '?--sxxt>+--=') throw Error('mock.txt: ' + n);
  // The simple way: how it works, what it wastes, two ideas that don't work, and what it costs next to two wrong costs.
  const lim = LIMIT[n], [way, waste] = mine ? mine.replace(/^e!? /, '').split(' | ') : SIMPLE[n], v = STEPS.read(lim.t), said = get('s')[0], costs = said.startsWith('= ') ? said.slice(2).split(' | ') : said.split(' | ').map(c => { const y = STEPS.count(c, v); return `O(${c}): ${y >= 1e300 ? '' : 'up to '}${STEPS.say(y < 1000 ? y : +y.toPrecision(2))} steps, so ${STEPS.fits(y) ? 'fast enough' : y < 2e8 ? 'risky' : 'too slow'}`; });
  if (!waste || costs.length !== 3 || get('x').some(l => l.split(' ~ ').length !== 2) || lim.w && said.split(' | ')[0] !== lim.w[1]) throw Error('mock.txt, the simple way: ' + n);
  const easy = { way, waste, no: get('x').map(l => l.split(' ~ ')).map(([a, b]) => [a + '.', b]), costs: costs.map(c => c.split(': ')[0]), cost: costs[0], lim: lim.t, ...costs[0].endsWith('fast enough') && { fine: 1 }, ...mine.startsWith('e!') && { best: 1 } };
  // tests.json: a wrong line, and the inputs that do and don't show it. tests.py checked it by running the code.
  const T = TESTS[n]; if (!T || T.sum !== EX[id].sum) throw Error(`tests.json is old for ${n}. Run: python3 practice/tests.py`); const { sum: _, ...test } = T;
  return { n: +n, id, test, easy, ask: L.slice(0, 3).map(l => l.slice(2).split(' ~ ')), time: get('t')[0].split(' | '), more: get('>')[0], more3: L.slice(8, 11).map(l => l.slice(2)), why: get('=')[0] };
});
// bugs.json: one bug for each problem, checked by bugs.py. tools.json: the Python toolbox, checked by tools.py.
const { kinds: BUG_KINDS, ...BUGS } = JSON.parse(fs.readFileSync(path.join(from, 'bugs.json'), 'utf8')), TOOLS = JSON.parse(fs.readFileSync(path.join(from, 'tools.json'), 'utf8'));
for (const id in CODE) { const B = BUGS[CODE[id].n]; if (!B || B.sum !== EX[id].sum) throw Error(`bugs.json is old for ${id}. Run: python3 practice/bugs.py`); delete B.sum; }
if (TOOLS.sum !== sum(fs.readFileSync(path.join(from, 'tools.txt'), 'utf8'))) throw Error('tools.json is old. Run: python3 practice/tools.py');
for (const [, L] of TOOLS.groups) for (const t of L) { t.used = t.find === '-' ? [] : Object.keys(CODE).filter(id => new RegExp(t.find).test(CODE[id].code.join('\n'))); delete t.find; }
// The cheat sheets: everything on them comes from the chapters, so it's always the same as there.
const SHEETS = {}, STAR = new Function(fs.readFileSync(book('path.js'), 'utf8') + '\nreturn STOPS')();
// The time of a solution, without the memory and the reasons: “O(n) time and O(1) memory.” becomes “O(n)”.
const timeOf = c => { const at = c.indexOf('O('); let d = 0, i = at + 1; if (at >= 0 && /^(About |Practically |Roughly )?$/.test(c.slice(0, at))) { do { d += c[i] === '(' ? 1 : c[i] === ')' ? -1 : 0; i++; } while (d); if (/^( time\b|[.,]|$)/.test(c.slice(i))) return c.slice(0, i); } return c.split(/\. |, because|, no matter|\.$/)[0]; };
for (const { slug } of SITES) {
  const read = f => fs.readFileSync(path.join(__dirname, 'topics', slug, f), 'utf8'), [KIT, NOTES] = new Function(`${fs.readFileSync(book('kit.js'), 'utf8')}\n${read('notes.js')}\nreturn [KIT, NOTES]`)(), B = basics(slug, KIT), bugs = new Function('return ' + read('app.js').match(/\n  bugs: (\[[\s\S]*?\]\]),\n/)[1])();
  const X = SHEETS[slug] = { tip: B.tip, use: B.use, ops: B.ops, bugs, pats: Object.keys(PATTERNS).filter(k => PATTERNS[k][3] === slug), tricks: STAR.filter(s => s.site === slug).map(s => { const t = tricks.find(t => t.site === slug && t.id === s.id); return [t.id, t.emoji, t.name, t.clue, NOTES[t.id][2]]; }), nc: Object.keys(CODE).filter(id => id.startsWith(slug + '/')).map(id => [id, CODE[id].hint[2] || questions.find(q => q.id === id).why, timeOf(CODE[id].cost)]) };
  if (bugs.length !== 4 || !X.pats.length || !X.tricks.length || !X.nc.length || X.tricks.some(t => !t[4])) throw Error('cheat sheet: something is missing in ' + slug);
}
fs.mkdirSync(to); fs.cpSync(path.join(from, 'python-314'), path.join(to, 'python-314'), { recursive: true }); for (const f of ['coding.js', 'slow.js', 'say.js', 'recall.js', 'ready.js', 'cheat.js', 'bugs.js', 'tools.js', 'mistakes.js', 'runner.js', 'judge.py', 'hunt.py', 'index.html', 'app.js', 'patterns.js', 'pairs.js', 'guide.js']) fs.copyFileSync(path.join(from, f), path.join(to, f));
fs.writeFileSync(path.join(to, 'data.js'), `// Made by build.js from bank.txt and the chapters.\nconst QUESTIONS = ${JSON.stringify(questions)};\nconst REST = ${JSON.stringify(Object.fromEntries(Object.entries(texts).filter(([id]) => !questions.some(q => q.id === id)).map(([id, T]) => [id, { id, trick: T.trick, lc: T.lc }])))};\nconst TWISTS = ${JSON.stringify(twists)};\nconst CLUES = ${JSON.stringify(clues)};\nconst SKELETONS = ${JSON.stringify(skeletons)};\nconst SAYS = ${JSON.stringify(says)};\nconst IDEAS = ${JSON.stringify(ideas)};\nconst SNIPS = ${JSON.stringify(snips)};\nconst SHEETS = ${JSON.stringify(SHEETS)};\nconst BUG_KINDS = ${JSON.stringify(BUG_KINDS)};\nconst TOOLS = ${JSON.stringify(TOOLS.groups)};\n`);
fs.writeFileSync(path.join(to, 'code.js'), `// Made by build.js: the code exercises and the mock interviews.\nconst CODE = ${JSON.stringify(CODE)};\nconst MOCK = ${JSON.stringify(MOCK)};\nconst BUGS = ${JSON.stringify(BUGS)};\n`);
// Finished tricks come back: the clue, and the line that does the trick next to three plain lines of the same code.
// Here, a second line is just as important, so there's only the question about the clue.
const TWO_LINES = 'first-sighting jump-to-the-smaller start-at-the-end seats next-order three-zones horse-race fill-from-back two-windows worst-on-top fill-the-first-hole two-decide-everything name-the-islands dig-from-both-sides leave-a-timestamp turn-it-into-houses best-and-how-many swap-with-the-last-one count-the-ways-too begin-in-the-middle take-it-out-of-the-brackets guess-how-many-steps how-many-stories-can-they-tell'.split(' ');
const OLD = {}, depth = l => [...l.replace(/'[^']*'|"[^"]*"|#.*$/g, '')].reduce((n, c) => n + ('([{'.includes(c) ? 1 : ')]}'.includes(c) ? -1 : 0), 0), open = l => depth(l) !== 0;
// The lines that belong together, from book.js, and all of them as one line.
const whole = new Function(/^const whole = [\s\S]*?^};/m.exec(fs.readFileSync(path.join(__dirname, 'book', 'book.js'), 'utf8'))[0] + '\nreturn whole')(), oneLine = (code, [from, to]) => code.slice(from, to + 1).map(l => l.trim().replace(/\s+#.*$/, '')).join(' ').replace(/([([{]) /g, '$1');
const plainness = l => /^(from|import|def|class|@|#|else|elif|try|continue|break|pass)\b|^$/.test(l) || open(l) ? 99 : /^return\b/.test(l) || /^[\w., [\]]+ = [^()]*$/.test(l) && !/\bfor\b/.test(l) ? 1 : /^for \w+(, \w+)* in |^if not |^if len/.test(l) ? 2 : / = /.test(l) ? 3 : /^(if|while)\b/.test(l) ? 4 : 5;
for (const { slug } of SITES) {
  const { LESSONS } = require(path.join(__dirname, 'topics', slug, 'lessons.js')), NOTES = new Function(fs.readFileSync(path.join(__dirname, 'topics', slug, 'notes.js'), 'utf8') + '\nreturn NOTES')();
  for (const L of LESSONS) {
    const T = L.code.split('\n').map(l => l.split('¤')), bare = i => T[i][0].trim().replace(/\s+#.*$/, ''), [key, , tip] = NOTES[L.id], rate = i => plainness(bare(i)) + (T[i][1] === T[key][1] ? 3 : 0), all = T.map(l => l[0]), [from, to] = whole(all, key), begins = i => whole(all, i)[0] === i, seen = new Set([bare(key)]);
    const no = T.map((_, i) => i).filter(i => plainness(bare(i)) < 99 && (i < from || i > to) && begins(i)).sort((a, b) => rate(a) - rate(b)).filter(i => !seen.has(bare(i)) && seen.add(bare(i))).slice(0, 3);
    OLD[`${slug}/${L.id}`] = { e: L.emoji, name: L.name, g: L.group, clue: L.signal, tip, code: T.map(l => l[0].trimEnd()), key, ...to > from && { all: [from, to, oneLine(all, [from, to])] }, ...no.length === 3 && !TWO_LINES.includes(L.id) && { no } };
  }
}
for (const id of TWO_LINES) if (!Object.keys(OLD).some(k => k.endsWith('/' + id))) throw Error('build.js: no trick ' + id);
fs.writeFileSync(path.join(to, 'old.js'), `// Made by build.js from the chapters: the tricks that come back.\nconst OLD = ${JSON.stringify(OLD)};\n`);
// Every lesson links to its pattern: is it easy to mix up with others (then there's a yes-or-no drill), or not?
for (const s of SITES) {
  const of = {}, simple = Object.fromEntries(classics.filter(c => c.site === s.slug).map(c => [c.lc[0], SIMPLE[c.lc[0]]])); for (const q of questions) { const [slug, id] = q.id.split('/'); if (slug === s.slug) of[id] = [q.pat, PATTERNS[q.pat][0], PATTERNS[q.pat][1]]; }
  // slow.json: the slow ways with their code and their steps. slowways.py recorded them, so they must belong to slow.txt as it is now.
  const dirs = [path.join(__dirname, 'topics', s.slug), path.join(out, s.slug)], { sum: made, ...slow } = JSON.parse(fs.readFileSync(path.join(dirs[0], 'slow.json'), 'utf8')), has = Object.keys(slow).map(Number);
  if (made !== sum(fs.readFileSync(path.join(dirs[0], 'slow.txt'), 'utf8'))) throw Error(`slow.json is old for ${s.slug}. Run: python3 practice/slowways.py`);
  // races.json: how many steps both ways need. It must belong to both codes as they are now. 17 only works for two digits, so it can't race.
  const RACE = JSON.parse(fs.readFileSync(path.join(from, 'races.json'), 'utf8')), races = {};
  for (const n of has) { const R = RACE[n], better = codes.find(c => c.nc && c.n === n); if (!R !== (!!slow[n].bad || n === 17)) throw Error(`races.py: ${n} ${R ? 'can’t race' : 'has no race'}`); if (!R) continue;
    if (R.sum !== sum(`${slow[n].code.map(l => l[0]).join('\n')}\n${better.code}`)) throw Error(`races.json is old for ${n}. Run: python3 practice/races.py`); races[n] = { what: R.what, rows: R.rows }; }
  for (const n in simple) if (!process.env.WIP && !!simple[n][1] !== has.includes(+n)) throw Error(`slow.txt, ${s.slug}: ${n} ${simple[n][1] ? 'is missing' : 'has no slow way'}`);
  // Some slow ways are animated with a smaller example than the question has. The page says so.
  for (const n of has) { const e = EG[`${s.slug}/lc-${n}`], tight = t => t.replace(/\s/g, '').replace(/'/g, '"'), fig = tight(slow[n].fig); if (e && n !== 141 && (/^`\w+\(/.test(fig) ? !e.in.every(x => fig.includes(tight(x[1]).replace(/∞/g, 'inf'))) : [207, 210, 211, 2013].includes(n))) slow[n].other = 1; }
  for (const dir of dirs) { fs.writeFileSync(path.join(dir, 'slow.js'), `// Made by build.js from slow.json.\nconst SLOW = ${JSON.stringify(slow)};\n`); fs.appendFileSync(path.join(dir, 'heads.js'), `const PATTERN_OF = ${JSON.stringify(of)};\nconst SIMPLE = ${JSON.stringify(simple)};\nconst SLOW_WAYS = ${JSON.stringify(has)};\nconst RACES = ${JSON.stringify(races)};\nconst EXPLAIN = ${JSON.stringify(explained(s.slug))};\nconst COSTS = ${JSON.stringify(costsOf(s.slug))};\nconst WORDS = ${JSON.stringify(wordsFor(s.slug))};\n`); }
}
console.log('practice:', questions.length, 'questions,', PAIRS.length, 'pairs,', twists.length, 'what-ifs,', clues.length, 'clues,', ideas.length + snips.length, 'speed questions,', Object.keys(CODE).length, 'code exercises,', MOCK.length, 'interviews');
if (new Set(MOCK.map(m => m.n)).size !== Object.keys(CODE).length || MOCK.length !== Object.keys(CODE).length) throw Error('mock.txt: every problem needs exactly one interview');
// Vercel's free plan takes up to 100 MB for one deploy.
const mb = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).reduce((n, f) => n + fs.statSync(path.join(f.parentPath, f.name)).size, 0) / 1e6;
console.log('public/ ready:', tricks.length, 'tricks,', films.length, 'videos,', Math.round(mb), 'MB');
if (mb > 95) console.warn('This is close to the 100 MB that Vercel’s free plan allows, or over it.');
