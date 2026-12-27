"""Makes steps.json: which lines of code really run in each step of the animations.

python3 practice/steps.py (after a change to a solution or to the steps of an animation)
python3 practice/steps.py two-pointers/glue graphs/lc-200 (only shows these pages, and doesn't write anything)

The pictures and texts of the 385 tricks, the 148 NeetCode pages and the 18 pages with the basics are written by hand. So this script really runs each
code on the example of its animation (calls.txt), writes down every line, and matches it with the steps, in order.
It stops if the answer is different, if a step has no line that ran, or if a value in a picture isn't the real one."""
import ast, copy, difflib, hashlib, itertools, json, math, operator, os, random, re, signal, subprocess, sys, types
from collections import Counter
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, HERE); sys.setrecursionlimit(5000)
import judge

# ---------- what calls.txt can use ----------
def do(o, *ops):
    out = []
    for name, *a in ops:
        r = getattr(o, name)(*copy.deepcopy(a))
        if r is not None: out.append(copy.deepcopy(r))
    return out
def it(o, *ops):  # the list inside of an object, after some calls
    do(o, *ops); return list(next(v for v in vars(o).values() if isinstance(v, list)))
def after(f, x): r = f(x); return x if r is None else r
def node(t, v): return t if not t or t.val == v else node(t.left, v) or node(t.right, v)
def inorder(t): return inorder(t.left) + [t.val] + inorder(t.right) if t else []
def row(vals):
    n = [judge.Node(v) for v in vals]
    for a, b in zip(n, n[1:] + [None]): a.next = b; a.prev = a.child = None
    for a, b in zip(n, n[1:]): b.prev = a
    return n
def looped(vals, k): n = row(vals); n[-1].next = n[k]; return n[0]
def woven(vals, to):  # a list with random arrows
    n = row(vals)
    for a, k in zip(n, to): a.random = n[k]
    return n[0]
def arrows(h):
    out = []
    while h: out.append([h.val, h.random.val]); h = h.next
    return out
def branches(): a, b, c = row([1, 2, 3, 4]), row([7, 8, 9]), row([11]); a[1].child = b[0]; b[1].child = c[0]; return a[0]
def level(t):
    q = [t]
    for x in q: q += [y for y in (x.left, x.right) if y]
    return q
def nexted(t):
    for x in level(t): x.next = None
    return t
def chained(t): return sorted([x.val, x.next.val] for x in level(t) if x.next)
def pauses(o):
    out = []
    while o.hasNext(): out.append(o.next())
    return out
def lanes(List, Node):  # the skip list of the picture: search for 14, then add 12 with heads and tails
    s, by = List(), {v: Node(v, []) for v in (3, 6, 9, 14, 18)}
    for lane, vals in enumerate(((3, 6, 9, 14, 18), (6, 9, 18), (9,))):
        x = s.head
        for v in vals:
            if x is s.head: x.next[lane] = by[v]
            else: x.next.append(by[v])
            x = by[v]
        if x is not s.head: x.next.append(None)
    out = [s.search(14)]; dice('random', [.9, .1]); s.add(12); x = s.head.next[1]
    while x: out.append(x.val); x = x.next[1]
    return out
def place(f, n, back): return f(looped(range(n), back)).val
def shared(f): a, b, c = row([4, 1]), row([5, 6, 1]), row([8, 4, 5]); a[-1].next = b[-1].next = c[0]; return str(f(a[0], b[0]).val)
G = {}
def dice(name, vals):  # the next random numbers
    c = iter(vals); G[name] = f = lambda *a: next(c)
    if hasattr(G.get('random'), name): G['random'] = types.SimpleNamespace(**{name: f})
HELP = {f.__name__: f for f in (do, it, after, node, inorder, looped, woven, arrows, branches, nexted, chained, pauses, lanes, place, shared, dice)}
HELP.update(judge=judge, L=judge.to_list, T=judge.to_tree, **{k: getattr(operator, k) for k in ('xor', 'or_', 'and_', 'mul')})

# ---------- running ----------
class Slow(Exception): pass
def ring(*_): raise Slow
def simple(v):
    if v is None or isinstance(v, bool): return ''
    if isinstance(v, (int, str)): return str(v)
    if isinstance(v, float): return '%g' % round(v, 4)
    return simple(v.val) if hasattr(v, 'val') else ''
def inside(f, watch, last):
    """What's in the data structures of shapes.txt right now. A name that this function doesn't know belongs to one of its callers."""
    out = []
    for (kind, name, show, *_), old in zip(watch, last):
        g = f; first, _, rest = name.partition('.')
        while g is not None and g.f_code.co_filename == 'your code' and first not in g.f_locals: g = g.f_back
        if g is None or g.f_code.co_filename != 'your code' or rest and not hasattr(g.f_locals[first], rest): out.append(old); continue
        box = getattr(g.f_locals[first], rest) if rest else g.f_locals[first]; know = {**g.f_globals, **g.f_locals}
        if kind == 'dict': out.append([[say(k), [say(y) for y in v] if isinstance(v, (list, set, tuple)) else say(v)] for k, v in ((eval(show, {**know, 'k': k, 'v': v}) if show else (k, v)) for k, v in list(box.items()))]); continue
        rows = []
        for x in sorted(box, key=lambda x: (str(type(x)), x)) if kind == 'set' else list(box):
            v = eval(show, {**know, 'x': x}) if show else x; v = v if isinstance(v, tuple) else (v,)
            rows.append([' '.join([say(v[0])]), say(v[1]) if len(v) > 1 else '', say(x)])
        out.append(rows)
    return out
def say(x):
    if isinstance(x, tuple): return ', '.join(map(say, x))
    if hasattr(x, 'val'): return say(x.val)
    return ('%g' % round(x, 4) if isinstance(x, float) else str(x)).replace('-', '−', isinstance(x, (int, float)))
def events(thunk, watch=(), pics=None):
    """Every line that runs: [line, frame, kind, variables, name of the function]. Kinds: l = the line begins, r = back in it after a call, c = the head of a function.
    pics gets the contents of the watched data structures before each of them, and at the end."""
    ev, ids, keep, ends = [], {}, [], {}; box = [None] * len(watch)
    def look(f):
        nonlocal box
        if watch: box = inside(f, watch, box)
    code = lambda f: f is not None and f.f_code.co_filename == 'your code'
    inner = lambda f: f.f_code.co_name.startswith('<') and f.f_code.co_name != '<module>'
    def up(f):
        f = f.f_back
        while f is not None and (not code(f) or inner(f)): f = f.f_back
        return f
    def values(f, back=None):
        v = {k: simple(x) for k, x in list(f.f_locals.items())}; o = f.f_locals.get('self')
        if hasattr(o, '__dict__'): v.update({'self.' + k: simple(x) for k, x in vars(o).items()})
        if back is not None: v['↩'] = simple(back)
        return {k: x for k, x in v.items() if x}
    def add(f, kind, line, back=None):
        if id(f) not in ids: ids[id(f)] = len(ids); keep.append(f)
        look(f); ev.append((line - 1, ids[id(f)], kind, values(f, back), f.f_code.co_name))
        if watch: pics.append(box)
    def tr(f, e, a):
        if not code(f): return None
        if inner(f):  # a generator or a lambda: its lines count for the function around it
            p = up(f)
            if e == 'line' and p is not None and (not ev or ev[-1][0] != f.f_lineno - 1): add(p, 'l', f.f_lineno)
        elif e == 'call': add(f, 'c', f.f_code.co_firstlineno)
        elif e == 'line': add(f, 'l', f.f_lineno)
        elif e == 'return':
            look(f); p = up(f); ends[ids.get(id(f))] = values(f)
            if p is not None: add(p, 'r', p.f_lineno, a)
        return tr
    signal.signal(signal.SIGALRM, ring); signal.setitimer(signal.ITIMER_REAL, 8); sys.settrace(tr)
    try: r = thunk()
    finally: sys.settrace(None); signal.setitimer(signal.ITIMER_REAL, 0)
    if watch: pics.append(box)
    return ev, r, ends
def run(d, call, watch=(), pics=None):
    global G
    random.seed(1); G = g = judge.prepare('\n'.join(l[0] for l in d['code']), d['n'] if d['kind'] == 'nc' else 0)
    for k, v in HELP.items(): g.setdefault(k, v)
    if d['kind'] == 'basics': call = call or d['test']
    if call: return events(lambda: eval(call, g), watch, pics)
    m = re.match(r'\w+\((.*)\)$', d['test'], re.S); args = judge.read(m.group(1)); ev, r, ends = events(lambda: judge.call(d['n'], d['name'], g, args), watch, pics); return ev, judge.plain(r), ends
def norm(x):
    if isinstance(x, judge.ListNode): return norm(judge.from_list(x))
    if isinstance(x, judge.TreeNode): return norm(judge.from_tree(x))
    if isinstance(x, (list, tuple)): return [norm(y) for y in x]
    if isinstance(x, (set, frozenset)): return sorted(map(norm, x), key=repr)
    return x
def same(a, b):
    if isinstance(a, list) and isinstance(b, list):
        if len(a) == len(b) and all(map(same, a, b)): return True
        if b and all(isinstance(y, str) for y in b): return [''.join(x) if isinstance(x, list) else x for x in a] == b
        return sorted(map(repr, a)) == sorted(map(repr, b)) or [x for x in a if x is not None] == b != a
    if isinstance(a, (int, float)) and isinstance(b, (int, float)): return abs(a - b) < 2e-3
    return a == b or str(a) == str(b)

# ---------- matching ----------
def spans(src):
    """Line -> all the lines of its statement. For if, for, while and def, only the head."""
    out, text = {}, src.split('\n')
    for n in ast.walk(ast.parse(src)):
        if not isinstance(n, ast.stmt): continue
        body = getattr(n, 'body', None); a = n.lineno; b = max(a, body[0].lineno - 1) if isinstance(body, list) else n.end_lineno
        lines = [i - 1 for i in range(a, b + 1) if text[i - 1].strip() and text[i - 1].strip()[0] != '#']
        for i in lines: out[i] = lines
    return out
def loops(src): return {n.lineno - 1 for n in ast.walk(ast.parse(src)) if isinstance(n, (ast.For, ast.While))}
class Visit:
    """Lines with the same tag that ran one after the other."""
    def __init__(self, tag, lines, frame, i, kind, line, name): self.tag, self.lines, self.frame, self.first, self.last, self.kind, self.line, self.name = tag, lines, frame, i, i, kind, line, name
def visits(ev, ends, tag, sp, fine=(), loop=()):
    """A block with an inner loop stays together until its first line runs again, except for the tags in "fine"."""
    out, open_ = [], False
    for i, (l, f, k, _, name) in enumerate(ev):
        S = sp.get(l, [l]); t = tag[l] or next((tag[x] for x in S if tag[x]), ''); lines = [x for x in S if tag[x] in ('', t)]
        if not t:
            if k != 'r': open_ = False
            continue
        c = out[-1] if out and open_ and out[-1].tag == t and out[-1].frame == f else None
        if c and k != 'r' and not (t in fine and l in loop) and (l > c.line or t not in fine and l > c.lines[0]): c.lines += [x for x in lines if x not in c.lines]; c.last, c.line = i, l
        else: out.append(Visit(t, lines, f, i, k, l, name))
        open_ = True
    then, f = [None] * len(ev), dict(ends)
    for i in range(len(ev) - 1, -1, -1):  # what the function knows after this line
        v = ev[i][3]; then[i] = {**v, **f.get(ev[i][1], {}), **({'↩': v['↩']} if '↩' in v else {})}; f[ev[i][1]] = v
    for x in out: x.before, x.then = ev[x.first][3], then[x.last]
    return out
WORD = re.compile(r'[A-Za-z0-9.−-]+')
def fits(shown, real): return real is not None and any(str(x).replace('−', '-').strip() == real for x in shown)
def named(steps, ev):
    """The values in the pictures that have the name of a variable."""
    names = {k for e in ev for k in e[3]}; out = []
    for s in steps:
        L = []
        for x in s[2]:
            w = x[1].strip(); n = next((k for k in (w, w.lower(), 'self.' + w) if k in names), None)
            if n: L.append((n, x[2:], w))
        out.append(L)
    return out
def match(at, steps, code, see, back, full):
    """The best way to give each step the lines that ran for it, in order. A step may stand for several rounds of a loop, and two steps may talk about the same lines.
    "full" is what it's worth to end with a full round, and not with the last test of a loop.
    "back" is what it costs to begin in the middle of a block, after a call: a tree that answers from the bottom up needs that."""
    st = [s[0] for s in steps]; n, m = len(at), len(st); NEG = -10**9
    W = [{w.strip('.').replace('−', '-') for w in WORD.findall(re.sub('[*`]', ' ', s[1]))} for s in steps]
    used = [set(re.findall(r'self\.\w+|\w+', ' '.join(code[l][0].split('#')[0] for l in a.lines))) | {'↩'} for a in at]
    home, box = {}, any('class ' in l[0] for l in code)
    for a in at: home.setdefault(a.tag, a.name)  # where the tag runs first. Its lines in a helper count less, but not in a class
    most = {}
    for a in at: most[a.tag] = max(most.get(a.tag, 0), len(set(a.lines)))
    def score(i, j, late=False):
        a = at[i]; v = {x for k, x in a.then.items() if k in used[i]}; x = 3 * len(v & W[j]) / len(v) if v else 0
        q = [fits(o, a.then.get(k)) or not late and fits(o, a.before.get(k)) for k, o, _ in see[j] if k in a.then]
        return x + (7 * sum(q) / len(q) if q else 0) - ((.5 if late else back) if a.kind == 'r' else 0) - (4 if not box and a.name != home[a.tag] else 0) + full * len(set(a.lines)) / most[a.tag]
    new = {(i, j): score(i, j) for i in range(n) for j in range(m) if st[j] == at[i].tag}; late = {k: score(*k, True) for k in new}
    f = [[NEG] * (m + 1) for _ in range(n + 1)]; o = [[NEG] * (m + 1) for _ in range(n + 1)]; fw, ow = {}, {}; f[0][0] = 0
    for j in range(1, m + 1): f[0][j] = f[0][j - 1] - 9; fw[0, j] = 'lost'
    for i in range(1, n + 1):
        a = at[i - 1]; near = i > 1 and a.tag == at[i - 2].tag and a.frame == at[i - 2].frame
        if a.kind == 'r': near = near or next((b.tag == a.tag for b in at[i - 2::-1] if b.frame == a.frame), False)
        for j in range(m + 1):
            c = [(f[i - 1][j] - (0 if a.kind == 'r' else .3), 'skip')]
            if j:
                c.append((f[i][j - 1] - 9, 'lost'))
                if st[j - 1] == a.tag:
                    s = new[i - 1, j - 1]; q = [(f[i - 1][j - 1] + 10 + s, 'new'), (o[i - 1][j] - (0 if near else 3 if a.frame == at[i - 2].frame else 9) + late[i - 1, j - 1] - new.get((i - 2, j - 1), 0), 'more')]
                    if j > 1 and st[j - 2] == st[j - 1]: q.append((o[i][j - 1] - 2 + s, 'same'))
                    o[i][j], ow[i, j] = max(q); c.append((o[i][j], 'take'))
            f[i][j], fw[i, j] = max(c)
    res = [[] for _ in st]; i, j, inside = n, m, False
    while i or j:
        w = ow[i, j] if inside else fw[i, j]
        if not inside:
            if w == 'skip': i -= 1
            elif w == 'lost': j -= 1
            else: inside = True
            continue
        res[j - 1].append(i - 1)
        if w == 'new': i -= 1; j -= 1; inside = False
        elif w == 'more': i -= 1
        else: j -= 1
    return [r[::-1] for r in res]
def widen(at, res):
    """A call can interrupt a block. The rest of the block still belongs to the step, and so do the lines with its tag in the function that it calls."""
    taken = {i for x in res for i in x}; out = [list(x) for x in res]
    for j, x in enumerate(res):
        if not x: continue
        end = next((y[0] for y in res[j + 1:] if y), len(at)); start = max((y[-1] for y in res[:j] if y), default=-1); a, b = at[x[0]], at[x[-1]]; top = max(l for i in x for l in at[i].lines); low = min(a.lines)
        for i in range(x[-1] + 1, end):
            c = at[i]
            if i in taken or c.tag != b.tag: continue
            if c.frame == b.frame and i - 1 in out[j] and c.first == at[i - 1].last + 1: out[j].append(i); taken.add(i); continue  # the next round
            if c.frame == b.frame and (c.kind == 'r' or c.lines[0] > top) or c.frame > b.frame and c.name != b.name: out[j].append(i); taken.add(i); top = max(top, *c.lines) if c.frame == b.frame else top
        for i in range(x[0] - 1, start, -1):
            c = at[i]
            if i not in taken and c.tag == a.tag and c.frame == a.frame and (a.kind == 'r' and c.kind != 'r' or max(c.lines) < low): out[j].insert(0, i); taken.add(i); low = min(low, *c.lines); a = c
    return out
def follow(ev, at, res, tag, see):
    """If the picture already shows what a line without a tag does right after the step, then that line belongs to the step."""
    more = [[] for _ in res]
    for j, x in enumerate(res):
        if not x: continue
        a = at[x[-1]]; first = at[x[0]]; bad = [(n, o) for n, o, _ in see[j] if n in a.then and not fits(o, a.then[n]) and not fits(o, first.before.get(n))]; got = []
        for i in range(a.last + 1, len(ev) if bad else 0):
            l, f, k, v, _ = ev[i]
            if f != a.frame or k == 'r': break
            if got and all(fits(o, v.get(n)) for n, o in bad): more[j] = got; break
            if tag[l]: break
            got.append(l)
    return more

class Track:
    """Follows the entries of one data structure from line to line, so each one keeps its number (u) wherever it goes."""
    def __init__(self, kind): self.kind, self.u, self.now = kind, 0, []
    def fresh(self, row): self.u += 1; return [self.u, *row]
    def go(self, rows, line):
        """The new contents. Returns [the entries that left, with their side], [those that came], {those with a new value: the old one}."""
        old, new, out, came, turned = self.now, [], [], [], {}; key = (lambda r: r[0]) if self.kind == 'dict' else tuple
        if self.kind in ('stack', 'queue', 'deque'):
            a, b = [tuple(r[1:]) for r in old], [tuple(r) for r in rows]; keep = {}
            if self.kind == 'stack': n = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b))); keep = {i: i for i in range(n)}
            else:
                for m in difflib.SequenceMatcher(None, a, b, False).get_matching_blocks(): keep.update({m.b + i: m.a + i for i in range(m.size)})
            if self.kind == 'deque' and len(b) < len(a) and set(b) <= set(a):  # equal ones: only the code knows the side
                if 'popleft' in line and a[len(a) - len(b):] == b: keep = {i: i + len(a) - len(b) for i in range(len(b))}
                elif 'popleft' not in line and a[:len(b)] == b: keep = {i: i for i in range(len(b))}
            for i, r in enumerate(rows): new.append(old[keep[i]] if i in keep else self.fresh(r)); came += [] if i in keep else [new[-1]]
            kept = set(keep.values())
            for i, r in enumerate(old):
                if i not in kept: out.append((r, 'back' if self.kind == 'stack' or self.kind == 'deque' and ('popleft' not in line or any(k < i for k in kept)) else 'front'))
            if self.kind != 'queue': out.reverse()
        else:
            left = {}
            for r in old: left.setdefault(key(r[1:]), []).append(r)
            for r in rows:
                x = left.get(key(r)); x = x.pop() if x else None  # of equal ones, the top leaves
                if x is None: x = self.fresh(r); came.append(x)
                elif x[1:] != r: turned[x[0]] = x[2]; x = [x[0], *r]
                new.append(x)
            out = [(r, '') for r in old if any(r is x for y in left.values() for x in y)]
        self.now = new; return out, came, turned
def shape(kind, pics, cuts, lines):
    """For each step: now = the entries, new = the numbers of those that came, out = those that left, was = old values."""
    t, res, at = Track(kind), [], 0
    for j, end in enumerate(cuts):
        out, new, was = [], [], {}
        for i in range(at, end + 1):
            if pics[i] is None: continue
            o, c, w = t.go(pics[i], lines[i - 1] if i else '')
            for r, side in o: out.append([r[0], r[1], r[2], side]) if j else None
            new += [r[0] for r in c]
            for u, v in w.items(): was.setdefault(u, v)
        at = end + 1; here = {r[0] for r in t.now}; s = {'now': [list(r) for r in t.now]}
        if j and (n := [u for u in new if u in here]): s['new'] = n
        if out: s['out'] = out
        if j and (w := {u: v for u, v in was.items() if u in here and u not in new and next(r[2] for r in t.now if r[0] == u) != v}): s['was'] = w
        res.append(s)
    return res

def solve(job):
    d, call, notes, watch = job; pics = []
    try: ev, r, ends = run(d, call, watch, pics)
    except BaseException as e: return d['id'], None, [f'the code stops: {e!r}'], None, None
    wrong = [] if same(norm(r), d['answer']) else [f"the code returns {norm(r)}, and the animation says {d['answer']}"]
    code, steps = d['code'], d['steps']; src = '\n'.join(l[0] for l in code); tag = [l[1] if len(l) > 1 else '' for l in code]; sp = spans(src); see = named(steps, ev)
    comment = lambda l: code[l][0].strip()[:1] == '#'
    only = {t for t in tag if t and all(comment(l) for l in range(len(code)) if tag[l] == t)}
    at = visits(ev, ends, tag, sp); want, have = Counter(s[0] for s in steps), Counter(a.tag for a in at if a.kind != 'r'); fine = {t for t in want if want[t] > have[t]} | {t for k, a in notes.get(-1, []) if k == 'split' for t in a}
    if fine: at = visits(ev, ends, tag, sp, fine, loops(src))
    show = [j for j in range(len(steps)) if ('quiet', []) not in notes.get(j, [])]; ways = []
    for full, back in ((4, 4), (4, .5)) if watch else ((0, 4), (0, .5)):  # full rounds: only for the pages of shapes.txt so far
        c = [[] for _ in steps]
        for j, x in zip(show, match(at, [steps[j] for j in show], code, [see[j] for j in show], back, full)): c[j] = x
        ways.append((c, widen(at, c)))
    cuts = []; core, res = max(ways, key=lambda w: sum(len({l for i in x for l in at[i].lines}) for x in w[1])); more = follow(ev, at, res, tag, see); on, via, was = [], [], -1
    for j, x in enumerate(res):
        L = {l for i in x for l in at[i].lines} | set(more[j]); t = steps[j][0]
        if t in only: L = {l for l in range(len(code)) if tag[l] == t}
        first, last = (min(at[i].first for i in x), max(at[i].last for i in x)) if x else (was + 1, was)
        for kind, a in notes.get(j, []):
            if kind != 'quiet':
                L = set(a); reach = range(was + 1, next((at[y[0]].first for y in core[j + 1:] if y), len(ev))) if kind == 'at' else ()
                if kind == 'at' and (there := [i for i in reach if ev[i][0] in L]): last = next((i for i in there if L <= {q for k in there if k <= i for q in sp.get(ev[k][0], [ev[k][0]])}), there[-1])
                if kind == 'at' and not L <= {q for i in reach for q in sp.get(ev[i][0], [ev[i][0]])}: wrong.append(f'step {j}: the lines {a} don’t run here')
        if not L and j not in notes and t not in only: wrong.append(f'step {j} ({t}): no line runs for it: {steps[j][1][:80]}')
        if not L <= {q for e in ev for q in sp.get(e[0], [e[0]])} and t not in only and not any(k == 'never' for k, _ in notes.get(j, [])): wrong.append(f'step {j}: one of the lines {sorted(L)} never runs')
        L |= {l for l in range(len(code)) if comment(l) and l + 1 in L and tag[l]}  # a note between two lines
        way = {q for i in range(was + 1, last + 1) if ev[i][2] == 'l' for q in sp.get(ev[i][0], [ev[i][0]])} - L if L else set(); was = max(was, last)
        on.append(sorted(L)); via.append(sorted(way)); cuts.append(max([was, *(at[x[-1]].last + len(more[j]) for _ in x[:1])]) + 1)
        if x and not notes.get(j):
            a, b, last_ = at[x[0]], at[x[-1]], [v for v in more[j]]
            for n, o, w in see[j]:
                if n in b.then and not last_ and not fits(o, b.then[n]) and not fits(o, a.before.get(n)) and o[0] not in ('', '–', '?') and not any(k == 'fine' and (not v or w in v) for k, v in notes.get(-1, [])): wrong.append(f'step {j} ({t}): the picture says {w} = {" or ".join(map(str, o))}, and the code has {a.before.get(n)} → {b.then[n]}')
    if watch: cuts[-1] = len(ev)
    drawn = [{'kind': w[0], 'name': w[1], **({'note': w[3]} if w[3] else {}), **({'for': w[4]} if w[4] else {}), 'steps': shape(w[0], [p[i] for p in pics], cuts, [code[e[0]][0] for e in ev])} for i, w in enumerate(watch)]
    for w, x in zip(watch, drawn):
        if not any(s['now'] for s in x['steps']): wrong.append(f'shapes.txt: {w[1]} is always empty')
    return d['id'], (on, via), wrong, len(ev), drawn

def shapes():
    out = {}
    for line in open(os.path.join(HERE, 'shapes.txt'), encoding='utf8').read().split('\n'):
        if not line or line[0] == '#': continue
        page, what, show, note, old = [w.strip() for w in line.split('|')]; kind, name = what.split()
        if kind not in ('heap', 'stack', 'queue', 'deque', 'dict', 'set'): raise SystemExit(f'shapes.txt: {line}')
        out.setdefault(page, []).append((kind, name, show, note, old))
    return out

def calls():
    out, slug = {}, ''
    for line in open(os.path.join(HERE, 'calls.txt'), encoding='utf8').read().split('\n'):
        if line.startswith('## '): slug = line[3:]; continue
        if not line or line[0] == '#': continue
        page, call, *rest = [w.strip() for w in line.split('|')]; notes = {}
        for w in rest[0].split('; ') if rest else []:
            kind, *a = w.split(' ')
            if kind in ('fine', 'split'): notes.setdefault(-1, []).append((kind, a))
            elif kind == 'quiet': [notes.setdefault(int(j), []).append(('quiet', [])) for j in a]
            else: notes.setdefault(int(kind), []).append((a[0], [int(x) for x in a[1:]]))
        out[f'{slug}/{page}'] = (call, notes)
    return out
def total(d): return hashlib.sha1(json.dumps([d['code'], [s[:2] for s in d['steps']]], ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()[:10]
if __name__ == '__main__':
    if os.environ.get('PYTHONHASHSEED') != '0': os.execve(sys.executable, [sys.executable, *sys.argv], {**os.environ, 'PYTHONHASHSEED': '0'})
    pages = json.loads(subprocess.run(['node', 'build.js', '--steps'], cwd=ROOT, capture_output=True, check=True).stdout); how = calls(); draw = shapes(); only = [a for a in sys.argv[1:] if '/' in a]; bad = 0; out = {}
    if set(how) - {d['id'] for d in pages}: raise SystemExit(f"calls.txt: no such page: {set(how) - {d['id'] for d in pages}}")
    if set(draw) - {d['id'] for d in pages}: raise SystemExit(f"shapes.txt: no such page: {set(draw) - {d['id'] for d in pages}}")
    pages = [d for d in pages if not only or d['id'] in only]
    with Pool() as pool: found = pool.map(solve, [(d, *how.get(d['id'], ('', {})), draw.get(d['id'], ())) for d in pages], 4)
    full = {}
    for d, (id_, lines, wrong, n, drawn) in zip(pages, found):
        for w in wrong: bad += 1; print(f'{id_}: {w}')
        if lines: out[id_] = {'sum': total(d), 'on': lines[0], 'via': lines[1]}
        if drawn: full[id_] = {'sum': out[id_]['sum'], 'list': drawn}
        if only and lines:
            print(f"\n{id_}   {how.get(id_, ('',))[0] or d.get('test')}   ({n} lines ran)")
            for k, l in enumerate(d['code']): print(f"{k:3} {l[0]:70}{l[1] if len(l) > 1 else ''}")
            for j, s in enumerate(d['steps']): print(f"{j:3} {s[0]:7}{lines[0][j]}{'  on the way ' + str(lines[1][j]) if lines[1][j] else ''}   {s[1][:110]}")
    print(f'{len(out)} pages, {sum(len(x["on"]) for x in out.values())} steps, {bad} to fix')
    if os.environ.get("OUT"): json.dump(out, open(os.environ["OUT"], "w"))
    if bad and not only: sys.exit(1)
    if only:
        for id_, x in full.items():
            for b in x['list']: print(f"\n{id_}: {b['kind']} {b['name']}"); [print(f'{j:3} {s}') for j, s in enumerate(b['steps'])]
    else:
        json.dump(out, open(os.path.join(HERE, 'steps.json'), 'w'), separators=(',', ':'))
        json.dump(full, open(os.path.join(HERE, 'shapes.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
