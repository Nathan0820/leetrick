// Builds public/ from home/, book/ and topics/. Run after any change: node build.js
const fs = require('fs'), path = require('path');
const SITES = [ // order = suggested order on the map; key = where each site keeps its quiz progress
  { slug: 'arrays-hashing', key: 'ah-tricks', icon: '🗄️' },
  { slug: 'two-pointers', key: 'tp-tricks', icon: '🐸' },
  { slug: 'stack', key: 'st-tricks', icon: '🥞' },
  { slug: 'sliding-window', key: 'sw-tricks', icon: '🍣' },
  { slug: 'binary-search', key: 'bs-tricks', icon: '🔍' },
  { slug: 'linked-list', key: 'll-tricks', icon: '🔗' },
  { slug: 'trees', key: 'tr-tricks', icon: '🌳' },
  { slug: 'heap', key: 'hp-tricks', icon: '⛰️' },
  { slug: 'backtracking', key: 'bt-tricks', icon: '🧭' },
  { slug: 'tries', key: 'tri-tricks', icon: '🔤' },
  { slug: 'graphs', key: 'gph-tricks', icon: '🕸️' },
  { slug: 'dp-1', key: 'dp1-tricks', icon: '🪜' },
  { slug: 'intervals', key: 'iv-tricks', icon: '📅' },
  { slug: 'greedy', key: 'gr-tricks', icon: '🍬' },
  { slug: 'dp-2', key: 'dp2-tricks', icon: '🧮' },
  { slug: 'advanced-graphs', key: 'adv-tricks', icon: '🗺️' },
  { slug: 'bits', key: 'bit-tricks', icon: '🔢' },
  { slug: 'math', key: 'math-tricks', icon: '📐' },
];
const swap = (text, from, to, where) => { if (text.split(from).length !== 2) throw Error(`${where}: expected once: ${from}`); return text.replace(from, () => to); };
const favicon = e => `<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>${e}</text></svg>">`;
const out = path.join(__dirname, 'public');
fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(path.join(__dirname, 'home'), out, { recursive: true });
// The shared look goes next to the home page and into every topic, so each topic also works by itself.
const book = f => path.join(__dirname, 'book', f), BOOK = ['book.css', 'book.js', 'kit.js', 'parchment.webp'];
fs.writeFileSync(book('book.css'), fs.readFileSync(book('art.css'), 'utf8') + fs.readFileSync(book('book.src.css'), 'utf8'));
for (const f of BOOK) for (const to of [out, ...SITES.map(s => path.join(__dirname, 'topics', s.slug))]) if (to !== out || f !== 'kit.js') fs.copyFileSync(book(f), path.join(to, f));
const tricks = [], classics = [];
for (const s of SITES) {
  const from = path.join(__dirname, 'topics', s.slug), to = path.join(out, s.slug), read = f => fs.readFileSync(path.join(from, f), 'utf8');
  fs.mkdirSync(to);
  let html = read('index.html');
  html = swap(html, '<meta name="claude:search"', '<meta name="description"', s.slug);
  html = swap(html, '<style>', favicon(s.icon) + '\n<style>', s.slug);
  // Tells book.js where the map is, so it adds the way home and the chapter tabs.
  html = swap(html, '<script src="lessons.js">', '<script>window.LEETRICK_HUB = "../"</script><script src="lessons.js">', s.slug);
  if (!read('app.js').includes(`key: '${s.key}'`)) throw Error(s.slug + ': progress key changed');
  fs.writeFileSync(path.join(to, 'index.html'), html);
  for (const f of ['app.js', 'lessons.js', 'notes.js', 'classics.js', ...BOOK]) fs.copyFileSync(path.join(from, f), path.join(to, f));
  const { LESSONS, CLASSICS = [] } = require(path.join(from, 'lessons.js'));
  const PAGES = new Function(`${fs.readFileSync(book('kit.js'), 'utf8')}\n${read('classics.js')}\nreturn CLASSIC_PAGES`)();
  for (const [p, tip] of CLASSICS) { const X = PAGES[p[0]]; if (!X) throw Error(`${s.slug}: no page for ${p[0]}`); if (!LESSONS.some(L => L.id === (X.under || X))) throw Error(`${s.slug}: ${p[0]} is under an unknown trick`);
    classics.push({ site: s.slug, emoji: '🔥', name: p[1], clue: tip.replace(/\*\*/g, ''), lc: p.slice(0, 4), id: X.under ? `lc-${p[0]}` : X }); }
  for (const L of LESSONS)
    tricks.push({ site: s.slug, id: L.id, emoji: L.emoji, name: L.name, clue: L.signal, lc: L.lc.slice(0, 4), quiz: L.quiz.length, more: L.practice.map(p => [p[0], p[1]]) });
}
fs.writeFileSync(path.join(out, 'tricks.js'), `// Made by build.js from the lesson sites.\nconst KEYS = ${JSON.stringify(Object.fromEntries(SITES.map(s => [s.slug, s.key])))};\nconst TRICKS = ${JSON.stringify(tricks)};\nconst CLASSICS = ${JSON.stringify(classics)};\n`);
console.log('public/ ready:', tricks.length, 'tricks');
