// The roadmap: all chapters as a tree. The home page and the NeetCode page both draw it, and each says what's in a box.
// Where each chapter sits: x (percent) and row.
const SPOTS = { 'arrays-hashing': [50, 0], 'two-pointers': [40, 1], stack: [72, 1], 'binary-search': [14.6, 2], 'sliding-window': [40, 2], 'linked-list': [65.2, 2], trees: [40, 3], tries: [14.6, 4], heap: [40, 4], backtracking: [72, 4],
  intervals: [12.2, 5], greedy: [36.8, 5], graphs: [61.4, 5], 'dp-1': [86, 5], 'advanced-graphs': [36.8, 6], 'dp-2': [61.4, 6], bits: [86, 6], math: [73.7, 7] };
const ROADS = ['arrays-hashing two-pointers', 'arrays-hashing stack', 'two-pointers binary-search', 'two-pointers sliding-window', 'two-pointers linked-list', 'binary-search trees', 'linked-list trees',
  'trees tries', 'trees heap', 'trees backtracking', 'backtracking graphs', 'backtracking dp-1', 'heap intervals', 'heap greedy', 'heap advanced-graphs', 'graphs advanced-graphs', 'graphs dp-2', 'dp-1 dp-2', 'dp-1 bits', 'dp-2 math', 'bits math'];
// here: the chapter that you're in. box(chapter): { to: its link, done, all, more: other attributes }.
const roadmap = (here, box) => `<svg viewBox="0 0 100 800" preserveAspectRatio="none" aria-hidden="true">${ROADS.map(l => { const [[a, r], [b, s]] = l.split(' ').map(k => SPOTS[k]), y = r * 100 + 60, z = s * 100 + 60, m = (y + z) / 2; return `<path d="M${a} ${y}C${a} ${m} ${b} ${m} ${b} ${z}"/>`; }).join('')}</svg>`
  + CHAPTERS.map(c => { const [slug, name, e, k] = c, [x, y] = SPOTS[slug], { to, done, all, more = '' } = box(c);
    return `<a class="node ${slug === here ? 'here' : ''}" href="${to}" ${more} style="--x:${x};--y:${y};--k:${k}"><span class="e" aria-hidden="true">${e}</span><b>${safe(name).replace(' &amp;', '&nbsp;&amp;').replace(/\d-D/, '<span>$&</span>')}</b><span class="meter"><i style="width:${Math.round(done / all * 100)}%"></i></span><small>${done === all ? '✓ done' : `${done}/${all}`}</small></a>`; }).join('');
