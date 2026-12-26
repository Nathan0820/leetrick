// Builds public/ from home/, book/ and topics/. Run after any change: node build.js
const fs = require('fs'), path = require('path');
// The chapters, in the suggested order. book.js has the list.
const SITES = new Function(fs.readFileSync(path.join(__dirname, 'book/book.js'), 'utf8') + '\nreturn CHAPTERS')().map(([slug, , icon, , key, count]) => ({ slug, key, icon, count }));
const swap = (text, from, to, where) => { if (text.split(from).length !== 2) throw Error(`${where}: expected once: ${from}`); return text.replace(from, () => to); };
const favicon = e => `<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>${e}</text></svg>">`;
const out = path.join(__dirname, 'public');
fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(path.join(__dirname, 'home'), out, { recursive: true });
// The shared look goes next to the home page and into every topic, so each topic also works by itself.
const book = f => path.join(__dirname, 'book', f), BOOK = ['book.css', 'book.js', 'motion.js', 'kit.js'], CHAPTER_ONLY = ['kit.js'];
for (const f of BOOK) for (const to of [out, ...SITES.map(s => path.join(__dirname, 'topics', s.slug))]) if (to !== out || !CHAPTER_ONLY.includes(f)) fs.copyFileSync(book(f), path.join(to, f));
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
  return `// Made by build.js from heads.txt.\nconst HEADS = ${JSON.stringify(H)};\n`;
}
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
  for (const f of ['app.js', 'lessons.js', 'notes.js', 'classics.js', ...BOOK]) fs.copyFileSync(path.join(from, f), path.join(to, f));
  const { LESSONS, CLASSICS = [] } = require(path.join(from, 'lessons.js'));
  const [KIT, PAGES] = new Function(`${fs.readFileSync(book('kit.js'), 'utf8')}\n${read('classics.js')}\nreturn [KIT, CLASSIC_PAGES]`)();
  for (const dir of [from, to]) fs.writeFileSync(path.join(dir, 'heads.js'), heads(s.slug, LESSONS, KIT, PAGES));
  if (LESSONS.length !== s.count || LESSONS.some(L => L.quiz.length !== 2 || L.id.startsWith('lc-'))) throw Error(`${s.slug}: book.js counts ${s.count} tricks with two exercises each`);
  for (const [p, tip] of CLASSICS) { const X = PAGES[p[0]]; if (!X) throw Error(`${s.slug}: no page for ${p[0]}`); if (!LESSONS.some(L => L.id === (X.under || X))) throw Error(`${s.slug}: ${p[0]} is under an unknown trick`);
    classics.push({ site: s.slug, emoji: '🔥', name: p[1], clue: tip.replace(/\*\*/g, ''), lc: p.slice(0, 4), id: X.under ? `lc-${p[0]}` : X });
    if (X.under) texts[`${s.slug}/lc-${p[0]}`] = { ask: X.ask, why: tip, lc: p.slice(0, 4), nc: 1 }; }
  for (const L of LESSONS) {
    texts[`${s.slug}/${L.id}`] = { ask: L.problem, why: L.idea[0], lc: L.lc.slice(0, 4), trick: L.name, nc: CLASSICS.some(([p]) => PAGES[p[0]] === L.id) ? 1 : 0 };
    tricks.push({ site: s.slug, id: L.id, emoji: L.emoji, name: L.name, clue: L.signal, lc: L.lc.slice(0, 4), quiz: L.quiz.length, more: L.practice.map(p => [p[0], p[1]]) });
  }
}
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
if (wrong.length) throw Error(wrong.join('\n'));
PAIRS.forEach(p => p.slice(0, 2).forEach((x, i, two) => { const pat = x => typeof x === 'string' ? questions.find(q => q.id === x.replace(/\/(?=\d+$)/, '/lc-'))?.pat : x.pat; if (!PATTERNS[pat(x)] || pat(two[0]) === pat(two[1])) throw Error('pairs.js: ' + JSON.stringify(two)); }));
fs.mkdirSync(to); for (const f of ['index.html', 'app.js', 'patterns.js', 'pairs.js', 'guide.js']) fs.copyFileSync(path.join(from, f), path.join(to, f));
fs.writeFileSync(path.join(to, 'data.js'), `// Made by build.js from bank.txt and the chapters.\nconst QUESTIONS = ${JSON.stringify(questions)};\nconst TWISTS = ${JSON.stringify(twists)};\nconst CLUES = ${JSON.stringify(clues)};\n`);
// Every lesson links to its pattern: is it easy to mix up with others (then there's a yes-or-no drill), or not?
for (const s of SITES) {
  const of = {}; for (const q of questions) { const [slug, id] = q.id.split('/'); if (slug === s.slug) of[id] = [q.pat, PATTERNS[q.pat][0], PATTERNS[q.pat][1]]; }
  for (const dir of [path.join(__dirname, 'topics', s.slug), path.join(out, s.slug)]) fs.appendFileSync(path.join(dir, 'heads.js'), `const PATTERN_OF = ${JSON.stringify(of)};\n`);
}
console.log('practice:', questions.length, 'questions,', PAIRS.length, 'pairs,', twists.length, 'what-ifs,', clues.length, 'clues');
console.log('public/ ready:', tricks.length, 'tricks');
