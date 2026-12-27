"""Makes steps.json: which lines of code really run in each step of the animations.

python3 practice/steps.py (after a change to a solution or to the steps of an animation)
python3 practice/steps.py two-pointers/glue graphs/lc-200 (only shows these pages, and doesn't write anything)

The pictures and texts of the 385 tricks, the 148 NeetCode pages and the 18 pages with the basics are written by hand. So this script really runs each
code on the example of its animation (calls.txt), writes down every line, and matches it with the steps, in order.
It stops if the answer is different, if a step has no line that ran, or if a value in a picture isn't the real one."""
import ast, bisect, collections, copy, difflib, functools, hashlib, itertools, json, math, operator, os, pickle, random, re, signal, subprocess, sys, types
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
        box = getattr(g.f_locals[first], rest) if rest else g.f_locals[first]; know, up = dict(g.f_locals), g.f_back
        while up is not None and up.f_code.co_filename == 'your code': know = {**up.f_locals, **know}; up = up.f_back
        know = {**g.f_globals, **know}; minus = lambda t: re.sub(r'(?<![\w)–-])-(?=[\d.])', '−', t) if show else t
        if kind == 'dict': out.append([[minus(say(k)), [say(y) for y in v] if isinstance(v, (list, set, tuple)) else minus(say(v))] for k, v in ((eval(show, {**know, 'k': k, 'v': v}) if show else (k, v)) for k, v in list(box.items()))]); continue
        rows = []
        for x in sorted(box, key=lambda x: (str(type(x)), x)) if kind == 'set' else list(box):
            v = eval(show, {**know, 'x': x}) if show else x; v = v if isinstance(v, tuple) else (v,)
            rows.append([minus(say(v[0])), minus(say(v[1])) if len(v) > 1 else '', say(v if ' object at 0x' in say(x) else x)])
        out.append(rows)
    return out
MANY = 40
def still(v):
    """A value as it is now: a text, or a list, a set or a dictionary of texts. None if it can't be shown."""
    if v is None or isinstance(v, bool): return str(v)
    if isinstance(v, (int, float)): return say(v)
    if isinstance(v, str): return v if len(v) < 22 else None
    if hasattr(v, 'val') and not hasattr(v, '__len__'): return say(v.val) if isinstance(v.val, (int, str, float)) else None
    if isinstance(v, (list, collections.deque)) and len(v) <= MANY:
        if v and all(isinstance(r, list) for r in v): return ('grid', [[still(x) for x in r] for r in v]) if sum(map(len, v)) < 200 else None
        L = [still(x) for x in v]; return None if any(not isinstance(x, str) for x in L) else ('list', L)
    if isinstance(v, tuple) and 0 < len(v) < 5: L = [still(x) for x in v]; return None if any(not isinstance(x, str) for x in L) else '(' + ', '.join(L) + ')'
    if isinstance(v, (set, frozenset)) and len(v) <= MANY: L = [still(x) for x in v]; return None if any(not isinstance(x, str) for x in L) else ('set', sorted(L))
    if isinstance(v, dict) and len(v) <= MANY:
        d = {still(k): still(x) for k, x in v.items()}; d = {k: '[' + ', '.join(x[1]) + ']' if isinstance(x, tuple) and x[0] == 'list' else x for k, x in d.items()}
        return None if any(not isinstance(k, str) or not isinstance(x, str) or len(x) > 21 for k, x in d.items()) else ('dict', d)
def known(f):
    v = {k: still(x) for k, x in list(f.f_locals.items()) if k[0] != '_' and k != 'self'}; o = f.f_locals.get('self')
    if hasattr(o, '__dict__'): v.update({'self.' + k: still(x) for k, x in vars(o).items()})
    return {k: x for k, x in v.items() if x is not None}
def whole(x):
    """A list or a tree that the function gives back at the end."""
    if not isinstance(x, (judge.ListNode, judge.Node)): return f'the tree of {still(x)}'
    out, seen = [], set()
    while x is not None and id(x) not in seen: seen.add(id(x)); out.append(say(x.val)); x = getattr(x, 'next', None)
    t = ' → '.join(out); return t if x is None and len(t) < 26 and len(out) > 1 else out[0]
ARROWS = ('next', 'left', 'right', 'random', 'child', 'prev')
def links(f, met):
    """The arrows of all the nodes that the code has met so far: {(node, 'next'): the value of the next one}."""
    out, todo, g, seen = {}, list(met.values()), f, set()
    while g is not None and g.f_code.co_filename == 'your code':
        for x in list(g.f_locals.values()): todo += x if isinstance(x, list) and len(x) <= MANY else [x]
        g = g.f_back
    while todo and len(seen) < 60:
        x = todo.pop()
        if x is None or id(x) in seen or not isinstance(x, (judge.ListNode, judge.TreeNode, judge.Node)) or not isinstance(x.val, (int, str)): continue
        seen.add(id(x)); met[id(x)] = x
        for a in ARROWS:
            if hasattr(x, a): y = getattr(x, a); out[id(x), a] = (say(x.val), 'None' if y is None else say(y.val) if hasattr(y, 'val') else '?', id(y)); todo.append(y)
    return out
def moved(old, new):
    """The arrows that point somewhere else now: [node.next, old, new]."""
    return [[f'{new[k][0]}.{k[1]}', old[k][1], new[k][1]] for k in new if k in old and old[k][1:] != new[k][1:] and old[k][1] != new[k][1]]
def turns(name, a, b):
    """What happened to a variable: [name, old, new], [name, 0, [new ones]], [name, [those that left], 0] or [name, '', its first value]."""
    if a == b: return []
    if isinstance(b, str): return [[name, a if isinstance(a, str) else '', b]]
    if b[0] == 'grid' and isinstance(a, tuple) and a[0] in ('list', 'grid') and a[1] == b[1][:len(a[1])] and (new := ['[' + ', '.join(map(str, r)) + ']' for r in b[1][len(a[1]):]]) and len(new) < 4 and all(len(r) < 22 for r in new): return [[name, 0, new]]
    if not isinstance(a, tuple) or a[0] != b[0]: L = '[' + ', '.join(b[1]) + ']' if b[0] == 'list' else ''; return [[name, '', L]] if 2 < len(L) < 22 else []
    k, a, b = b[0], a[1], b[1]
    if k == 'list' and len(a) == len(b): return [[f'{name}[{i}]', x, y] for i, (x, y) in enumerate(zip(a, b)) if x != y]
    if k == 'grid':
        if len(a) == len(b): return [[f'{name}[{i}][{j}]', x, y] for i, (p, q) in enumerate(zip(a, b)) if len(p) == len(q) for j, (x, y) in enumerate(zip(p, q)) if x != y and isinstance(x, str) and isinstance(y, str)]
        A, B = (Counter('[' + ', '.join(map(str, r)) + ']' for r in L) for L in (a, b)); gone, new = list((A - B).elements()), list((B - A).elements())  # one more in the middle, or one less
        return ([[name, gone, 0]] if gone else []) + ([[name, 0, new]] if new else []) if len(gone + new) < 4 and all(len(r) < 22 for r in gone + new) else []
    if k == 'dict': return [[f'{name}[{x}]', a.get(x, ''), b[x]] for x in b if a.get(x) != b[x]] + ([[name, gone, 0]] if (gone := [x for x in a if x not in b]) else [])
    if k == 'set': gone, new = [x for x in a if x not in b], [x for x in b if x not in a]
    else:
        gone, new = list((Counter(a) - Counter(b)).elements()), list((Counter(b) - Counter(a)).elements())
    return ([[name, gone, 0]] if gone else []) + ([[name, 0, new]] if new else [])
def say(x):
    if isinstance(x, tuple): return ', '.join(map(say, x))
    if hasattr(x, 'val'): return say(x.val)
    return ('%g' % round(x, 4) if isinstance(x, float) else str(x)).replace('-', '−', isinstance(x, (int, float)))
def reader(src):
    """For each line: the values that it reads by position or by name, like nums[i] or node.val."""
    at = {}
    for n in ast.walk(ast.parse(src)):
        if isinstance(n, (ast.Subscript, ast.Attribute)) and not any(isinstance(x, (ast.Call, ast.Slice, ast.Lambda, ast.IfExp, ast.ListComp, ast.GeneratorExp)) for x in ast.walk(n)): at.setdefault(n.lineno, []).append(n)
    def get(n, v):
        if isinstance(n, ast.Constant): return n.value
        if isinstance(n, ast.Name): return v[n.id]
        if isinstance(n, ast.Attribute): return getattr(get(n.value, v), n.attr)
        if isinstance(n, ast.Subscript):
            a, i = get(n.value, v), get(n.slice, v); return a.get(i) if isinstance(a, dict) else a[i]
        if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.USub): return -get(n.operand, v)
        if isinstance(n, ast.BinOp): return {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.FloorDiv: operator.floordiv, ast.Mod: operator.mod}[type(n.op)](get(n.left, v), get(n.right, v))
        if isinstance(n, ast.Tuple): return tuple(get(x, v) for x in n.elts)
        raise KeyError
    def look(line, f):
        out = set()
        for n in at.get(line, ()):
            try: x = still(get(n, f.f_locals))
            except Exception: continue
            if isinstance(x, str): out.add(x.replace('−', '-'))
        return out
    return look
def events(thunk, watch=(), pics=None, facts=None, look_up=None):
    """Every line that runs: [line, frame, kind, variables, name of the function]. Kinds: l = the line begins, r = back in it after a call, c = the head of a function.
    pics gets the contents of the watched data structures before each of them, and at the end.
    facts gets the variables after each line, and [line number in the list, function, value] for what the functions return."""
    ev, ids, keep, ends, met = [], {}, [], {}, {}; box = [None] * len(watch)
    prev = None; nodes = facts is not None and any(re.search(r'\.(next|left|right|random|child|prev)\b[^=\n]*=(?!=)', l) for l in SRC[0])
    def after(f):
        nonlocal prev
        if facts is not None and ev:
            if len(facts[0]) < len(ev): facts[0].append(known(prev)); facts[3].append(links(prev, met) if nodes else None)
        prev = f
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
        look(f); after(f); ev.append((line - 1, ids[id(f)], kind, values(f, back), f.f_code.co_name))
        if watch: pics.append(box)
        if look_up: facts[2].append(look_up(line, f))
    def tr(f, e, a):
        if not code(f): return None
        if inner(f):  # a generator or a lambda: its lines count for the function around it
            p = up(f)
            if e == 'line' and p is not None and (not ev or ev[-1][0] != f.f_lineno - 1): add(p, 'l', f.f_lineno)
        elif e == 'call': add(f, 'c', f.f_code.co_firstlineno)
        elif e == 'line': add(f, 'l', f.f_lineno)
        elif e == 'return':
            look(f); after(f); p = up(f); ends[ids.get(id(f))] = values(f); facts is None or a is None or facts[1].append((len(ev) - 1, f.f_code.co_name, still(a) if p is not None or not hasattr(a, 'val') else whole(a)))
            if p is not None: add(p, 'r', p.f_lineno, a)
        return tr
    signal.signal(signal.SIGALRM, ring); signal.setitimer(signal.ITIMER_REAL, 8); sys.settrace(tr)
    try: r = thunk()
    finally: sys.settrace(None); signal.setitimer(signal.ITIMER_REAL, 0)
    if watch: pics.append(box)
    return ev, r, ends
SRC = [()]
def run(d, call, watch=(), pics=None, facts=None):
    SRC[0] = [l[0].split('#')[0] for l in d['code']]
    global G; look_up = reader('\n'.join(l[0] for l in d['code'])) if facts else None
    random.seed(1); G = g = judge.prepare('\n'.join(l[0] for l in d['code']), d['n'] if d['kind'] == 'nc' else 0)
    for k, v in HELP.items(): g.setdefault(k, v)
    if d['kind'] == 'basics': call = call or d['test']
    if call: return events(lambda: eval(call, g), watch, pics, facts, look_up)
    m = re.match(r'\w+\((.*)\)$', d['test'], re.S); args = judge.read(m.group(1)); ev, r, ends = events(lambda: judge.call(d['n'], d['name'], g, args), watch, pics, facts, look_up); return ev, judge.plain(r), ends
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
def words_of(xs): return {w for x in xs for w in re.split(r'[\s,→:()\[\]]+', x.replace('−', '-').replace('×', '')) if w}
def drawn_now(steps):
    """The values that are new in each picture: [in cells and chips], [on number cards], and {(place of the cell, value)}."""
    out, was = [], None
    for s in steps:
        now = (s[4], {(l, tuple(c)) for l, L in s[3] for c in L}, {(x[1], x[2]) for x in s[2] if x[0] == 'card' and x[1] != 'Answer'}); a, b, c = [], [], set()
        if was:
            if len(now[0]) == len(was[0]): c = {(i, y.replace('−', '-')) for i, (x, y) in enumerate(zip(was[0], now[0])) if x != y and y}; a += [y for _, y in c]
            a += [y for _, c in now[1] - was[1] for y in c]; b = [x for _, x in now[2] - was[2]]
        out.append((words_of(a), words_of(b), c)); was = now
    return out
def written(ev, facts, at):
    """What the lines of each visit wrote: {place: values}. A place in a list or a dictionary has a bracket."""
    after, out = facts[0] + [{}] * (len(ev) - len(facts[0])), []; before, last = {}, {}
    for i, e in enumerate(ev): before[i] = last.get(e[1], {}); last[e[1]] = after[i]
    for a in at:
        new = {}
        for k, v in after[a.last].items():
            for where, x, y in turns(k, before[a.first].get(k), v):
                if isinstance(y, str): new[where] = words_of([y])
                elif isinstance(y, list):
                    for q in y: new[f'{where}[+{q}]'] = words_of([q])
                if isinstance(y, str) and '[' in where:  # the place in the list, or in the grid row by row
                    i = [int(x) for x in re.findall(r'\[(\d+)\]', where)]
                    if len(i) == 1 and isinstance(v, tuple) and v[0] == 'list': new[where, 'at'] = (k, i[0], y.replace('−', '-'))
                    if len(i) == 2 and isinstance(v, tuple) and v[0] == 'grid': new[where, 'at'] = (k, sum(map(len, v[1][:i[0]])) + i[1], y.replace('−', '-'))
                if isinstance(y, list) and isinstance(v, tuple) and v[0] == 'list' and v[1][-len(y):] == y:
                    for q, z in enumerate(y): p = len(v[1]) - len(y) + q; new[f'{k}[{p}]', 'at'] = (k, p, z.replace('−', '-'))
        out.append(new)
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
def bold_words(steps): return [{w.strip('.').replace('−', '-') for b in re.findall(r'\*\*([^*]+)\*\*', s[1]) for w in WORD.findall(b)} - {''} for s in steps]
class Proof:
    """How well a stretch of the run explains a step: the new values of its picture, its bold words, and nothing that the picture doesn't show."""
    def __init__(self, steps, wrote, reads):
        self.new, self.bold, self.wrote, self.reads = drawn_now(steps), bold_words(steps), wrote, reads
        every, seen = [x for w in wrote for p, v in w.items() if isinstance(p, str) and '[' in p for x in v], set().union(*(x[0] for x in self.new)); self.drawn = bool(every) and sum(x in seen for x in every) > .6 * len(every)
        # Where does a list begin in the picture? The start that explains the most.
        self.start, cells, puts = {}, {c for x in self.new for c in x[2]}, {v for w in wrote for p, v in w.items() if isinstance(p, tuple)}
        for name in {k for k, _, _ in puts}:
            mine = {(i, x) for k, i, x in puts if k == name}; votes = Counter(p - i for i, x in mine for p, y in cells if x == y and p >= i)
            if votes and (top := votes.most_common(1)[0])[1] >= 3 and top[1] >= .5 * len(mine): self.start[name] = top[0]
    def rate(self, j, W, R):  # W: the last value of each place
        a, c, spots = self.new[j]; b = self.bold[j]; I = set().union(*(v for p, v in W.items() if isinstance(p, str) and '[' in p)); V = set().union(*(v for p, v in W.items() if isinstance(p, str) and '[' not in p))
        x = sum(1 if w in I else .4 if w in V else 0 for w in a) + len(c & (I | V)); n = len(a) + len(c); at = {(self.start[v[0]] + v[1], v[2]) for p, v in W.items() if isinstance(p, tuple) and v[0] in self.start}
        return (6 * x / n if n else 0) + (3 * len(b & (I | V | R)) / len(b) if b else 0) - (2.5 * min(3, len(I - a - c - b) + .5 * len(I & b - a - c)) if self.drawn and not self.start else 0) + 3 * min(3, len(at & spots)) - 4 * min(3, len(at - spots))
LINES = 1.5  # what one explained line is worth
HEAD, COVER = 4, 5  # a round that doesn't begin at its top costs 4, and a step with all lines of its tag gets 5
def align(at, steps, show, code, see, back, proof):
    """Like match, but every step gets a stretch of visits, and all of its rounds together must explain it."""
    st = [steps[j][0] for j in show]; n, m = len(at), len(st); NEG = -10**9; want = set(st)
    used = [set(re.findall(r'self\.\w+|\w+', ' '.join(code[l][0].split('#')[0] for l in a.lines))) | {'↩'} for a in at]; every, least = {}, {}
    for a in at: every.setdefault(a.tag, set()).update(a.lines); least[a.tag] = min(least.get(a.tag, 999), min(a.lines))
    words = [{w.strip('.').replace('−', '-') for w in WORD.findall(re.sub('[*`]', ' ', steps[j][1]))} for j in show]
    def end(i, j):  # what's true after the last round
        a = at[i]; v = {x for k, x in a.then.items() if k in used[i]}; q = [fits(o, a.then.get(k)) or fits(o, a.before.get(k)) for k, o, _ in see[j] if k in a.then]
        return (2 * len(v & words[j]) / len(v) if v else 0) + (7 * sum(q) / len(q) if q else 0)
    f = [[NEG] * (n + 1) for _ in range(m + 1)]; way = {}; f[0][0] = 0
    for j in range(m):
        J = show[j]
        for i in range(n + 1):
            base = f[j][i]
            if base <= NEG // 2: continue
            gap = base - (4 if j and st[j - 1] == st[j] and i else 9)
            if gap > f[j + 1][i]: f[j + 1][i] = gap; way[j + 1, i] = i
            W, R, S, cost, last = {}, set(), set(), 0, None
            for k in range(i, min(n, i + 90)):
                a = at[k]; W.update(proof.wrote[k])
                if a.tag != st[j]: cost += .3 if a.kind == 'r' else .6 if a.tag in want else .3; continue
                R |= proof.reads[k]; S |= set(a.lines)
                if last is None: cost += back - .5 if a.kind == 'r' else HEAD if min(a.lines) > least[a.tag] else 0  # a round begins at the top
                else: b = at[last]; cost += 0 if last == k - 1 and b.frame == a.frame or a.kind == 'r' and any(at[q].frame == a.frame and at[q].tag == a.tag for q in range(i, k)) else 1 if b.frame == a.frame else 3
                last = k; x = base + 10 + proof.rate(J, W, R) + end(k, j) + COVER * len(S) / len(every[a.tag]) - min(cost, 9)
                if x > f[j + 1][k + 1]: f[j + 1][k + 1] = x; way[j + 1, k + 1] = i
    i = max(range(n + 1), key=lambda i: f[m][i] - .3 * (n - i)); res = [[] for _ in show]
    for j in range(m, 0, -1): p = way[j, i]; res[j - 1] = [k for k in range(p, i) if at[k].tag == st[j - 1]]; i = p
    return res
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

def made_(k, here): return re.search(r'(?<![\w.])' + re.escape(k) + r'\b[^=\n]*(?<![<>=!])=(?!=)', here)
def other_(k, here): return re.search(r'(?m)^\s*(?:\w+, )*' + re.escape(k) + r'(?:, \w+)* = ', here)
def teller(ev, facts, code, hide, final=False):
    """Gives a function for one stretch of the run: what changed in the variables (see turns), and [function, '↩', value] for what came back."""
    shared, todo = set(), [compile('\n'.join(l[0] for l in code), 'x', 'exec')]
    while todo: c = todo.pop(); shared |= set(c.co_freevars); todo += [x for x in c.co_consts if hasattr(x, 'co_freevars')]
    after, back, _, arrows = facts; after = after + [after[-1] if after else {}] * (len(ev) - len(after)); arrows = arrows + [arrows[-1] if arrows else None] * (len(ev) - len(arrows))
    frames, own, gave = {}, [], [None] * len(ev)  # the moments of each call, and the last value of the variables that all calls share
    now, seen, again = {}, {}, set()
    for i, e in enumerate(ev):
        frames.setdefault(e[1], []).append(i); own.append(now); now = {**now, **{k: v for k, v in after[i].items() if k[:5] == 'self.' or k in shared}}
        if seen.setdefault(e[4], e[1]) != e[1]: again.add(e[1])  # the function has run before
    for i, n, v in back: gave[i] = (n, v)
    heads = {m.group(1): set(re.findall(r'\w+', m.group(2))) for l in code if (m := re.match(r'\s*def (\w+)\((.*)', l[0]))}
    def tell(at, end, lines):
        if end <= at: return []
        F, fn = ev[end - 1][1], ev[end - 1][4]; now = after[end - 1]; mine = frames[F]; i = bisect.bisect_left(mine, at) - 1; first = i < 0; given = heads.get(fn, set()) if first else set()
        old = dict(after[mine[i]]) if not first else {k: v for k, v in after[mine[0]].items() if k in given} if ev[mine[0]][2] == 'c' else {}
        for k in now:  # an object keeps its values between two calls, and so do the variables that inner functions share
            if k in own[at] and (k[:5] == 'self.' or k in shared): old[k] = own[at][k]
        here = '\n'.join(code[l][0].split('#')[0] for l in lines); L = []
        for k, v in now.items():
            if k in hide: continue
            T = turns(k, old.get(k), v)
            if final and T and isinstance(v, tuple) and v[0] in ('list', 'set') and k in old and (other_(k, here) or v[0] == 'list' and sum(t[0] != k for t in T) > max(2, len(v[1]) / 2)):  # another list, or all of it moved
                W = ('[%s]' if v[0] == 'list' else '{%s}') % ', '.join(v[1]); T = [[k, '', W]] if 2 < len(W) < 26 else T
            elif final and T and isinstance(v, tuple) and v[0] == 'grid' and isinstance(was := old.get(k), tuple) and was[0] == 'grid' and all(len(r) < 5 for r in v[1]) and (other_(k, here) or sorted(map(str, was[1])) == sorted(map(str, v[1]))):  # the rows only have another order
                R = [f"[{', '.join(map(str, r))}]" for r in v[1]]; n = len(R)
                while n > 1 and sum(map(len, R[:n])) + 2 * n > 27: n -= 1
                T = [[k, '', f"[{', '.join(R[:n])}{', …' * (n < len(R))}]"]]
            if k in given and not T and F in again and isinstance(v, str): L.append((1.5, [k, '', v])); continue  # which call is this?
            if len(T) > 4: T = T[:3] + [[k, '…', len(T) - 3]]
            made = made_(k, here); L += [((.5 * isinstance(v, str) if made else 1 if not isinstance(v, str) else 2), t) for t in T]
        if arrows[max(0, at - 1)] is not None and arrows[end - 1] is not None: L += [(-1, t) for t in moved(arrows[max(0, at - 1)], arrows[end - 1])[:4]]
        L = [t for _, t in sorted(L, key=lambda x: x[0])]
        r = next((gave[i] for i in range(end - 1, at - 1, -1) if gave[i]), None)
        if r and isinstance(r[1], (str, tuple)):
            v = r[1]; v = v if isinstance(v, str) else '[' + ', '.join(v[1]) + ']' if v[0] == 'list' else ''
            if v and len(v) < 26 and r[0] != '__init__': L = L[:3] + [[r[0], '↩', v]]
        return L if final else L[:4]
    return tell
def mood(text):
    """Does the text say yes or no?"""
    t = text.lower().replace('’', "'"); t = re.sub(r"(?:n't|\bnot|\bno)\b(?: \w+){0,2}? \**(?:good|valid|fine|possible|work|fit|enough|same|found)\b", ' not ', t); no = len(re.findall(r"\bno\b|n't\b|\bnot\b|\bnever\b|\bfail|\bstuck|\bfalse\b|\btoo (?:high|low|many|large|much|small)|\bdiffer", t)); yes = len(re.findall(r"\byes\b|\btrue\b|\bworks?\b|\bfits?\b|\bfine\b|\bgood\b|\bvalid\b|\bsame\b|\bpossible\b|\bfound\b|\benough\b", t))
    return None if bool(no) == bool(yes) else bool(yes)
def meant(v, s):
    """Does the step talk about this value? Otherwise it's the answer of a small helper, and it would only confuse."""
    if v in ('True', 'False'): return mood(s[1]) == (v == 'True')
    t = {w.strip('.').replace('−', '-') for w in WORD.findall(re.sub('[*`“”‘"]', ' ', ' '.join([s[1], *map(str, s[4]), *(str(c) for _, L in s[3] for x in L for c in x), *(str(x[2]) for x in s[2])])))}; w = [x for x in WORD.findall(v.replace('−', '-')) if x not in ('True', 'False')]
    if {x.lstrip('-') for x in w} <= {'0', '1'}: t = {x.strip('.').replace('−', '-') for x in WORD.findall(re.sub('[*`“”‘"]', ' ', s[1]))} if len(w) == 1 else set()  # these are everywhere
    return bool(w) and set(w) <= t and v != 'None'
def fair(M, j, a, b):
    """How many of the changes does the step talk about? Minus those that belong to the step before or after."""
    x, near = 0, set().union(*(M.say[q] for q in (j - 1, j + 1) if 0 <= q < len(M.say)))
    for name, old, new in M.tell(a, b, sorted(M.on[j])):
        for y in new if isinstance(new, list) else [] if new == 0 else [new]:
            parts = {w for w in re.split(r'[ ,()\[\]]+', str(y).replace('−', '-')) if w}
            x += 0 if not parts or old in ('…', '↩') else 1 if parts <= M.say[j] else -1 if parts <= near and not parts <= {'0', '1', 'None'} else 0
    return x
def finished(cuts, ev, tag, sp, on, pinned, M):
    """A step shouldn't end in the middle of a statement, like after the find() in root[find(a)] = b. Otherwise the change shows up one step late."""
    out = list(cuts)
    for j, b in enumerate(cuts[:-1]):
        if j in pinned or not 0 < b < len(ev) or not on[j]: continue
        i = b - 1
        while i >= 0 and not (ev[i][2] == 'l' and tag[ev[i][0]] and ev[i][0] in on[j]): i -= 1  # the last line that lights up
        if i < (cuts[j - 1] if j else 0): continue
        n = next((k for k in range(i + 1, len(ev)) if ev[k][1] == ev[i][1] and ev[k][2] == 'l' and ev[k][0] not in sp.get(ev[i][0], ())), len(ev))
        if b < n < cuts[j + 1] and not any(tag[e[0]] for e in ev[b:n] if e[1] != ev[i][1]): out[j] = n
        # And it ends with its round of the loop, when the next step begins with a new round or with other lines.
        b, t, top, end = out[j], tag[ev[i][0]], min(on[j]), None
        for k in range(b, cuts[j + 1]):
            l, f, kind = ev[k][:3]
            if kind == 'l' and tag[l] and (tag[l] != t or l == top or f != ev[i][1]): break
            if kind == 'l' and tag[l] == t: end = k
        else: end = None  # the next step would have nothing left
        if end is None: continue
        n = next((k for k in range(end + 1, len(ev)) if ev[k][1] == ev[end][1] and ev[k][2] == 'l' and ev[k][0] not in sp.get(ev[end][0], ())), len(ev))
        if n < cuts[j + 1] and set(on[j + 1]) & {q for e in ev[n:cuts[j + 1]] if e[2] == 'l' for q in sp.get(e[0], [e[0]])} >= set(on[j + 1]) & {q for e in ev[b:cuts[j + 1]] if e[2] == 'l' for q in sp.get(e[0], [e[0]])}: 
            a, z = out[j - 1] if j else 0, cuts[j + 1]
            if fair(M, j, a, n) + fair(M, j + 1, n, z) >= fair(M, j, a, b) + fair(M, j + 1, b, z): out[j] = n
    # The next value of a loop belongs to the next step. (Unless this step talks about it.)
    for j, b in enumerate(out[:-1]):
        a = out[j - 1] if j else 0
        if j in pinned or not on[j] or not 0 < b < len(ev) or b - 1 <= a: continue
        l, f, kind = ev[b - 1][:3]
        if kind != 'l' or tag[l] or not re.match(r'\s*for .*:', M.code[l][0]) or ev[b][1] != f or ev[b][0] <= l or not any(e[1] == f and e[0] > l for e in ev[a:b - 1]): continue
        if fair(M, j, a, b - 1) + fair(M, j + 1, b - 1, out[j + 1]) >= fair(M, j, a, b) + fair(M, j + 1, b, out[j + 1]): out[j] = b - 1
    return out
class Moments:
    """Finds the best moment for the end of each step. The lines alone often can't tell two rounds of a recursion apart. So this looks at everything that the reader sees at once:
    the text, the new values in the picture, what came back from a call, the data structures, and the line with the changes."""
    REACH = 13  # how many other moments it tries on each side
    def __init__(self, ev, facts, code, steps, tag, sp, watch, pics, proof, see, tell, on, pinned, quiet):
        self.ev, self.code, self.steps, self.tag, self.sp, self.watch, self.pics, self.proof, self.see, self.tell, self.on, self.pinned, self.quiet = ev, code, steps, tag, sp, watch, pics, proof, see, tell, on, pinned, quiet
        self.after = facts[0] + [facts[0][-1] if facts[0] else {}] * (len(ev) - len(facts[0])); self.back = {i: v for i, _, v in facts[1]}; m = lambda x: str(x).replace('−', '-').strip()
        text = [re.sub('[*`“”‘"]', ' ', s[1]) for s in steps]; self.words = [{w.strip('.').replace('−', '-') for w in WORD.findall(t)} for t in text]; self.bold = proof.bold; self.mood = [mood(t) for t in text]
        self.fresh = [{m(w) for w in a | b | {y for _, y in c}} for a, b, c in proof.new]; self.say = [a | b for a, b in zip(self.words, self.fresh)]
        self.lists = [[[m(x) for x in t.split(',') if x.strip()] for t in re.findall(r'\[([^\[\]]*)\]', s[1])] for s in steps]
        flat = lambda t: re.sub(r'[\s,\[\]·→]', '', m(t)); self.flat = flat; olds = [set()] + [{c[0] for _, L in s[3] for c in L} for s in steps[:-1]]
        self.chips = [{flat(c[0]) for _, L in s[3] for c in L if c[0] not in old} - {''} for s, old in zip(steps, olds)]
        self.panels = [[(i, next((c for l, c in s[3] if l.startswith(w[4])), None)) for i, w in enumerate(watch) if w[4] and w[4][0] != '~'] for s in steps]
        self.lines = [set(sp.get(e[0], [e[0]])) for e in ev]; self.mine = [{l for l in range(len(code)) if tag[l] == s[0]} for s in steps]; self.nested = {n.name: [a.arg for a in n.args.args if a.arg != 'self'] for n in ast.walk(ast.parse('\n'.join(l[0] for l in code))) if isinstance(n, ast.FunctionDef) and len({e[1] for e in ev if e[4] == n.name}) > 1}
        self.end, self.between = functools.cache(self.end), functools.cache(self.between)
        self.heads = loops('\n'.join(l[0] for l in code)); self.idle = len(steps) > 2 and steps[0][0] == steps[1][0] and 0 not in pinned and not any(p for _, p in self.panels[0])
    def end(self, j, b):
        """What's true at the moment b."""
        x = 0; e = self.ev[b - 1]; now = self.after[b - 1]; m = lambda v: str(v).replace('−', '-').strip()
        q = [any(m(o) == m(now[k]) for o in shown) for k, shown, _ in self.see[j] if isinstance(now.get(k), str)]; x += 7 * sum(q) / len(q) if q else 0
        for i, w in enumerate(self.watch):
            box = self.pics[min(b, len(self.pics) - 1)][i]
            if not box or w[0] not in ('stack', 'deque', 'queue'): continue
            have = [m(r[0]) for r in box]
            if have in self.lists[j]: x += 6
            elif w[0] == 'stack' and self.lists[j] and any(set(have) <= set(l) for l in self.lists[j]): x -= 2
            if w[0] == 'stack' and len(have) > 1 and ''.join(map(self.flat, have)) in self.chips[j] | {self.flat(t) for t in self.words[j]}: x += 5
        for i, p in self.panels[j]:
            box = self.pics[min(b, len(self.pics) - 1)][i]
            if p is None or box is None: continue
            only = not any(c[1] for c in p); f = lambda L: sorted(re.sub(r'[\s,]+', ' ', y[0] if only else f'{y[0]}|{y[1]}') for y in L); x += 4 if f(p) == f([(r[0], ' '.join(r[1]) if isinstance(r[1], list) else r[1]) for r in box]) else -8
        if e[4] in self.nested:  # which call are we in?
            q = [m(now[k]) for k in self.nested[e[4]] if isinstance(now.get(k), str)]; x += 2.5 * sum(1.4 if v in self.bold[j] else v in self.say[j] for v in q) / len(q) if q else 0
        if e[2] == 'l' and e[0] in self.heads and not (self.on[j] and self.on[j][-1] == e[0]) and b < len(self.ev) and self.ev[b][1] == e[1] and self.ev[b][0] > e[0]: x -= .8  # the next round of a loop belongs to the next step
        # The end of a step shouldn't cut a block into two, or reach into the lines of the next step.
        if b < len(self.ev):
            n = self.ev[b]
            if n[1] == e[1] and n[2] == 'l' and n[0] > e[0] and self.tag[n[0]] == self.tag[e[0]] == self.steps[j][0] and n[0] not in self.sp.get(e[0], ()): x -= 1.5
        return x
    def between(self, j, a, b):
        x, t = 0, self.steps[j][0]; run = set().union(*self.lines[a:b]) if b - a < 400 else set().union(*self.lines[a:a + 400]); hit = run & self.mine[j]
        if not hit and j not in self.quiet: return -30
        want = set(self.on[j]) & self.mine[j]; x += 3 * len(hit & want) / len(want) if want else 0
        k = b - 1; n = 0; after_ = self.steps[j + 1][0] if j + 1 < len(self.steps) else None
        while k >= a and self.tag[self.ev[k][0]] != t: n += self.tag[self.ev[k][0]] == after_ or .15; k -= 1
        x -= min(4, n); say, bold = self.say[j], self.bold[j]; nxt = self.say[j + 1] if j + 1 < len(self.say) else set(); m = lambda v: str(v).replace('−', '-').strip(); got = 0
        for name, old, new in self.tell(a, b, sorted(hit)):
            if old == '↩':
                v = m(new)
                if v in ('True', 'False'): x += 0 if self.mood[j] is None else 2 if self.mood[j] == (v == 'True') else -3
                elif v == 'None': pass
                else: x += 1 if v == '0' and v in say else 3 + (v in bold) if v in say or v.strip('[]') and set(re.split(r'[ ,]+', v.strip('[]()'))) <= say else -1.5 if v in ('0', '[]') else -3
                continue
            if old == '…': continue
            for y in new if isinstance(new, list) else [] if new == 0 else [new]:
                y = m(y)
                if y in ('True', 'False') and '[' not in name: got += 0 if self.mood[j] is None else 1 if self.mood[j] == (y == 'True') else -1.5; continue
                parts = [w for w in re.split(r'[ ,()\[\]]+', y) if w]; p = parts and set(parts) <= say
                got += (1.3 if y in bold else 1) if p else -.8 if parts and set(parts) <= nxt and y not in ('0', '1') else -.1
        x += max(-3, min(4, got)); W = {}
        for i in range(a, min(b, a + 200)): W.update(self.proof.wrote[i])
        return x + self.proof.rate(j, W, set().union(*self.proof.reads[a:min(b, a + 200)]) if b > a else set())
    def places(self, j, cuts):
        c = cuts[j]; lo, hi = (cuts[j - 2] if j > 1 else 0) + 1, (cuts[j + 2] if j + 2 < len(cuts) else len(self.ev)) - 1; ok = []
        if j in self.pinned or j == len(cuts) - 1: return [c]
        for step in (-1, 1):
            i, n = c, 0
            while n < self.REACH:
                i += step
                if not lo <= i <= hi: break
                e, f = self.ev[i - 1], self.ev[i] if i < len(self.ev) else None  # only after a line that did something, or before another frame
                if e[2] == 'c' or f and f[2] == 'r' and i - 1 not in self.back: continue
                ok.append(i); n += 1
        cut = lambda i: 0 < i < len(self.ev) and (p := self.ev[i - 1])[2] == (q := self.ev[i])[2] == 'l' and p[1] == q[1] and p[0] != q[0] and q[0] in self.sp.get(p[0], ())
        ok = [i for i in ok if not cut(i)] if any(not cut(i) for i in ok) else ok  # never in the middle of a line of code that is written on two
        if j == 0 and self.idle: ok.append(0)
        return sorted({*ok} if ok and cut(c) else {c, *ok})
    def best(self, cuts):
        n = len(cuts); on0 = cuts[0] > 0; C = [self.places(j, cuts) for j in range(n)]; score = {0: 0}; way = []
        for j in range(n):
            new, w = {}, {}
            for b in C[j]:
                u = self.end(j, b) - .04 * min(20, abs(C[j].index(b) - bisect.bisect_left(C[j], cuts[j]))) + (.6 if b == cuts[j] else 0); top = None
                for a, v in score.items():
                    if a >= b and not (a == b and (j in self.quiet or a == cuts[j - 1] and b == cuts[j] or j == 0)): continue
                    x = v + u + (self.between(j, a, b) if b > a else -1 if j == 0 and on0 else 0)
                    if top is None or x > top[0]: top = (x, a)
                if top: new[b], w[b] = top
            if not new: return cuts, 0
            score = new; way.append(w)
        b = cuts[-1]; out = [b]; total = score.get(b)
        if total is None: return cuts, 0
        for j in range(n - 1, 0, -1): b = way[j][b]; out.append(b)
        return out[::-1], total
def local(src):
    """{(function, name): the lines of the loop}, for the variables that only get a value inside of a loop."""
    out, tree = {}, ast.parse(src)
    def walk(n, fn, loops):
        for x in ast.iter_child_nodes(n):
            if isinstance(x, (ast.FunctionDef, ast.Lambda)): walk(x, getattr(x, 'name', fn), []); continue
            inner = loops + [set(range(x.lineno - 1, x.end_lineno))] if isinstance(x, (ast.For, ast.While)) else loops
            if isinstance(x, ast.Name) and isinstance(x.ctx, ast.Store) and not isinstance(n, ast.comprehension): out.setdefault((fn, x.id), []).append(loops[-1] if loops else set())
            walk(x, fn, inner)
    walk(tree, '<module>', []); return {k: set().union(*v) for k, v in out.items() if all(v)}
def news(ev, cuts, on, facts, code, hide):
    tell = teller(ev, facts, code, hide, True); home, old, out = local('\n'.join(l[0] for l in code)), set(), []
    for j, end in enumerate(cuts):
        fn = ev[end - 1][4] if end else ''; L = []; now = facts[0][end - 1] if 0 < end <= len(facts[0]) else {}
        for t in tell(cuts[j - 1] if j else 0, end, on[j]):
            k = (fn, t[0].split('[')[0])
            if t[1] != '↩' and k in home and not home[k] & set(on[j]): old.add(k); continue  # a leftover of a loop that is over
            if k in old and isinstance(t[2], str) and t[1] != '↩' and '[' not in t[0]: t = [t[0], '', t[2]]; old.discard(k)
            L.append(t)
        out.append(L[:4])
    return out
def agree(kind, drawn, steps, label):
    """How many steps have the same contents as the old panel. A picture may show it before or after its step."""
    good, bad, was = 0, [], None
    for j, (s, d) in enumerate(zip(steps, drawn['steps'])):
        p = next((c for l, c in s[3] if l.startswith(label)), None); now = [(r[1], r[2]) for r in d['now']]
        if kind == 'dict': now = [(k, ' '.join(v) if isinstance(v, list) else v) for k, v in now]
        if p is not None:
            only = not any(c[1] for c in p); f = lambda L: sorted(re.sub(r'[\s,]+', ' ', x[0] if only else f'{x[0]}|{x[1]}') for x in L)
            if f(p) == f(now) or was is not None and f(p) == f(was): good += 1
            else: bad.append(j)
        was = now
    return good, bad

def lists(steps, cuts, after):
    """Which steps show a list (like the heights of the columns) as it was earlier or later? Only for lists that nearly always look the same as in the picture."""
    out = {}; now = [after[c - 1] if 0 < c <= len(after) else {} for c in cuts]; clean = lambda x: str(x).replace('−', '-').strip(); flat = [[clean(c) for c in s[4]] for s in steps]
    rows = {'cells': flat, **{l: [next(([clean(c[0]) for c in p] for m, p in s[3] if m == l), None) for s in steps] for l in {m for s in steps for m, _ in s[3]}}}
    for name in {k for n in now for k in n}:
        real = [[clean(x) for x in n[name][1]] if isinstance(n.get(name), tuple) and n[name][0] == 'list' and all(isinstance(x, str) for x in n[name][1]) else None for n in now]
        if len({str(r) for r in real if r}) < 3 or max(len(r or ()) for r in real) < 3: continue
        best = (0,)
        for where, shown in rows.items():
            for at in range(0, max(len(f or ()) for f in shown) - 2) if where == 'cells' else (0,):
                hit = [j for j, (f, r) in enumerate(zip(shown, real)) if f and r and len(r) > 1 and (f[at:at + len(r)] == r if where == 'cells' else f == r)]
                if len(hit) > best[0]: best = (len(hit), where, at, hit)
        n = sum(bool(r) and len(r) > 1 for r in real)
        if best[0] < 3 or best[0] < .4 * n or len({str(real[j]) for j in best[3]}) < 3: continue
        _, where, at, hit = best
        for j, r in enumerate(real):
            if not r or j in hit or len(r) < 2 or not rows[where][j]: continue
            f = rows[where][j][at:at + len(r)]; lo, hi = (cuts[j - 1] if j else 0), (cuts[j + 1] if j + 1 < len(cuts) else len(after))
            then = [i for i in range(lo, min(hi, len(after))) if isinstance(v := after[i].get(name), tuple) and [clean(x) if isinstance(x, str) else 0 for x in v[1]] == f]
            if then: out.setdefault(j, []).append(f'{name} is {" ".join(r)}, and the picture shows {" ".join(f)}, like {name} {cuts[j] - 1 - min(then, key=lambda i: abs(cuts[j] - 1 - i))} lines before')
    return out
def learn(steps, see, cuts, after):
    """Pointers and cards often have a name of their own, like L for left. Which variable has the same value in nearly every step?"""
    seen, out = {}, {}
    for j, s in enumerate(steps):
        for x in s[2]:
            if x[0] != 'chip' and x[1] != 'Answer' and not any(w == x[1].strip() for _, _, w in see[j]): seen.setdefault(x[1].strip(), []).append((j, x[2:]))
    for w, L in seen.items():
        if len(L) < 4 or len({str(o[0]) for _, o in L}) < 3: continue
        votes = Counter(); times = Counter()
        for j, o in L:
            for k, v in (after[cuts[j] - 1] if 0 < cuts[j] <= len(after) else {}).items():
                if isinstance(v, str): times[k] += 1; votes[k] += str(o[0]).replace('−', '-').strip() == v.replace('−', '-')
        if votes and (top := max(votes, key=lambda k: votes[k]))and votes[top] >= 3 and votes[top] >= .65 * times[top] and times[top] >= .6 * len(L): out[w] = top
    return out
MOVED = [[]]
def solve(job):
    MOVED[0] = []
    d, call, notes, watch = job; pics, facts = [], ([], [], [], [])
    try: ev, r, ends = run(d, call, watch, pics, facts)
    except BaseException as e: return d['id'], None, [f'the code stops: {e!r}'], None, None
    wrong = [] if same(norm(r), d['answer']) else [f"the code returns {norm(r)}, and the animation says {d['answer']}"]
    code, steps = d['code'], d['steps']; src = '\n'.join(l[0] for l in code); tag = [l[1] if len(l) > 1 else '' for l in code]; sp = spans(src); see = named(steps, ev)
    comment = lambda l: code[l][0].strip()[:1] == '#'
    only = {t for t in tag if t and all(comment(l) for l in range(len(code)) if tag[l] == t)}
    at = visits(ev, ends, tag, sp); want, have = Counter(s[0] for s in steps), Counter(a.tag for a in at if a.kind != 'r'); fine = {t for t in want if want[t] > have[t]} | {t for k, a in notes.get(-1, []) if k == 'split' for t in a}
    if fine: at = visits(ev, ends, tag, sp, fine, loops(src))
    show = [j for j in range(len(steps)) if ('quiet', []) not in notes.get(j, [])]
    reads = [set().union(*facts[2][a.first:a.last + 1]) for a in at]; proof = Proof(steps, written(ev, facts, at), reads)
    def all_ways(see, show=show):
        ways = []
        for full, back in ((0, 4), (0, .5), (2, 4), (4, 4), (4, .5)):
            c = [[] for _ in steps]
            for j, x in zip(show, match(at, [steps[j] for j in show], code, [see[j] for j in show], back, full)): c[j] = x
            ways.append((c, widen(at, c)))
        for back in (4, .5) if ('old', []) not in notes.get(-1, []) else ():
            c = [[] for _ in steps]
            for j, x in zip(show, align(at, steps, show, code, [see[j] for j in show], back, proof)): c[j] = x
            ways.append((c, widen(at, c)))
        return ways
    ways = all_ways(see)
    one = [Visit('', [e[0]], e[1], i, e[2], e[0], e[4]) for i, e in enumerate(ev)]; each = Proof(steps, written(ev, facts, one), facts[2])
    hush = False
    def finish(core, res):
        more = follow(ev, at, res, tag, see); on, via, was, cuts, bad = [], [], -1, [], []
        for j, x in enumerate(res):
            L = {l for i in x for l in at[i].lines} | set(more[j]); t = steps[j][0]
            if t in only: L = {l for l in range(len(code)) if tag[l] == t}
            first, last = (min(at[i].first for i in x), max(at[i].last for i in x)) if x else (was + 1, was)
            for kind, a in notes.get(j, []):
                if kind == 'to':
                    runs = [i for i, e in enumerate(ev) if e[2] == 'l' and a[0] in sp.get(e[0], [e[0]]) and (i == 0 or ev[i - 1][0] not in sp.get(e[0], [e[0]]) or ev[i - 1][1] != e[1])]
                    if len(runs) < a[1]: bad.append(f'step {j}: line {a[0]} runs only {len(runs)} times'); continue
                    if runs[a[1] - 1] <= was: bad.append(f'step {j}: that is before the end of the last step')
                    last = runs[a[1] - 1]
                    while last + 1 < len(ev) and ev[last + 1][1:3] == ev[last][1:3] and ev[last + 1][0] in sp.get(ev[last][0], [ev[last][0]]): last += 1  # one line of code, written on two
                    L = {q for i in range(was + 1, last + 1) for q in sp.get(ev[i][0], [ev[i][0]]) if tag[q] == t}
                elif kind != 'quiet':
                    L = set(a); reach = range(was + 1, next((at[y[0]].first for y in core[j + 1:] if y), len(ev))) if kind == 'at' else ()
                    if kind == 'at' and (there := [i for i in reach if ev[i][0] in L]): last = next((i for i in there if L <= {q for k in there if k <= i for q in sp.get(ev[k][0], [ev[k][0]])}), there[-1])
                    if kind == 'at' and not L <= {q for i in reach for q in sp.get(ev[i][0], [ev[i][0]])}: bad.append(f'step {j}: the lines {a} don’t run here')
            if not L and j not in notes and t not in only and not (j == 0 and hush): bad.append(f'step {j} ({t}): no line runs for it: {steps[j][1][:80]}')
            if not L <= {q for e in ev for q in sp.get(e[0], [e[0]])} and t not in only and not any(k == 'never' for k, _ in notes.get(j, [])): bad.append(f'step {j}: one of the lines {sorted(L)} never runs')
            L |= {l for l in range(len(code)) if comment(l) and l + 1 in L and tag[l]}  # a note between two lines
            if L and not any(k == 'to' for k, _ in notes.get(j, [])):  # the lines without a tag at the end of the round belong to it, too
                k = max(last, was); f, l = ev[k][1], ev[k][0]
                while k + 1 < len(ev) and ev[k + 1][1] == f and ev[k + 1][2] == 'l' and ev[k + 1][0] > l and not tag[ev[k + 1][0]]: k += 1; l = ev[k][0]
                if k > max(last, was) and (k + 1 == len(ev) or ev[k + 1][1] != f or ev[k + 1][2] != 'l' or ev[k + 1][0] <= l): last = k
            way = {q for i in range(was + 1, last + 1) if ev[i][2] == 'l' for q in sp.get(ev[i][0], [ev[i][0]])} - L if L else set(); pin = any(k == 'to' for k, _ in notes.get(j, [])); was = max(was, last)
            on.append(sorted(L)); via.append(sorted(way)); cuts.append(was + 1 if pin else max([was, *(at[x[-1]].last + len(more[j]) for _ in x[:1])]) + 1)
            if x and not notes.get(j):
                a, b, last_ = at[x[0]], at[x[-1]], [v for v in more[j]]
                for n, o, w in see[j]:
                    if n in b.then and not last_ and not fits(o, b.then[n]) and not fits(o, a.before.get(n)) and o[0] not in ('', '–', '?') and not any(k == 'fine' and (not v or w in v) for k, v in notes.get(-1, [])): bad.append(f'step {j} ({t}): the picture says {w} = {" or ".join(map(str, o))}, and the code has {a.before.get(n)} → {b.then[n]}')
        cuts[-1] = len(ev); return rest(on, via, cuts, bad)
    def rest(on, via, cuts, bad):
        drawn = [{'kind': w[0], 'name': w[1], **({'note': w[3]} if w[3] else {}), **({'for': w[4].lstrip('~')} if w[4] else {}), 'steps': shape(w[0], [p[i] for p in pics], cuts, [code[e[0]][0] for e in ev])} for i, w in enumerate(watch)]
        fit = [agree(w[0], x, steps, w[4]) if w[4] and w[4][0] != '~' else (0, []) for w, x in zip(watch, drawn)]
        told = news(ev, cuts, on, facts, code, {w[1] for w in watch}); sure, hit, all_, gap = 0, 0, 0, {}
        for j, (a, c, _) in enumerate(proof.new):  # does this stretch of the run explain the picture?
            i, k = (cuts[j - 1] if j else 0), cuts[j]; W = {}; [W.update(x) for x in each.wrote[i:k]]; sure += proof.rate(j, W, set().union(*each.reads[i:k])); n, w = a | c, set().union(*(v for p, v in W.items() if isinstance(p, str)))
            if n: all_ += 1; hit += len(n & w) / len(n)
            at_ = {(each.start[v[0]] + v[1], v[2], v[0]) for p, v in W.items() if isinstance(p, tuple) and v[0] in each.start}
            for p, x, name in at_:  # the picture shows the same value at the same place, but in another step
                other = [q for q in range(len(steps)) if (p, x) in proof.new[q][2]]
                if other and j not in other: gap[j] = gap.get(j, []) + [f'{name}: {x} at place {p}, and the picture shows it in step {other}']
        return on, via, cuts, bad, drawn, fit, told, hit, all_, gap, sure
    # Of all ways: the fewest contradictions, then the best fit with the pictures, and then the most lines.
    names, after = {}, facts[0]
    def tells(cuts):  # the pointers and cards with their own names: the steps with another value than their variable
        off, was = {}, {}
        for j, s_ in enumerate(steps):
            now = after[cuts[j] - 1] if 0 < cuts[j] <= len(after) else {}
            for x in s_[2]:
                v = names.get(x[1].strip()) if x[0] != 'chip' else None
                if v in now and isinstance(now[v], str) and str(x[2]).replace('−', '-').strip() != now[v].replace('−', '-'): off.setdefault(j, []).append(f'{x[1]} = {x[2]}, and {v} is {was.get(v)} → {now[v]}')
            was = now
        return off
    good = lambda r: (-len(r[3]), -30 * sum(len(f[1]) for f in r[5]) + r[10] + LINES * sum(map(len, r[0])) - 3 * len(tells(r[2])))
    done = [finish(*w) for w in ways]; best = max(done, key=good); names = learn(steps, see, best[2], after)
    if names: done += [finish(*w) for w in all_ways([L + [(names[x[1].strip()], x[2:], x[1].strip()) for x in s_[2] if x[0] != 'chip' and x[1].strip() in names] for L, s_ in zip(see, steps)])]; best = max(done, key=good)
    if len(steps) > 2 and 0 in show and not any(proof.new[0][:2]) and not notes.get(0) and steps[1][0] == steps[0][0]:  # the first step may only explain the example
        hush = True; see_ = [L + [(names[x[1].strip()], x[2:], x[1].strip()) for x in s_[2] if x[0] != 'chip' and x[1].strip() in names] for L, s_ in zip(see, steps)]
        quiet = max((finish(*w) for w in all_ways(see_, show[1:])), key=good)
        if len(quiet[3]) <= len(best[3]) and good(quiet)[1] > good(best)[1] + 4: best = quiet
    if ('old', []) not in notes.get(-1, []) and not os.environ.get('ROUGH'):
        on, via, cuts = best[:3]; more = [L + [(names[x[1].strip()], x[2:], x[1].strip()) for x in s_[2] if x[0] != 'chip' and x[1].strip() in names] for L, s_ in zip(see, steps)]
        M = Moments(ev, facts, code, steps, tag, sp, watch, pics, each, more, teller(ev, facts, code, {w[1] for w in watch}), on, {j for j, L in notes.items() if any(k in ('to', 'at') for k, _ in L)}, {j for j in range(len(steps)) if ('quiet', []) in notes.get(j, []) or not on[j]})
        new, on, via = cuts, list(on), list(via)
        for _ in range(3):
            last, (new, _) = new, M.best(new)
            if new == last: break
        new = finished(new, ev, tag, sp, on, M.pinned, M)
        for j, b in enumerate(new):
            a = new[j - 1] if j else 0
            if (a, b) == (cuts[j - 1] if j else 0, cuts[j]) or j in M.pinned or not on[j]: continue
            if b == 0: on[j] = via[j] = []; continue
            if notes.get(j): via[j] = sorted({q for i in range(a, b) if ev[i][2] == 'l' for q in M.lines[i]} - set(on[j])); continue
            run_ = set().union(*(M.lines[i] for i in range(a, b))); L = run_ & (M.mine[j] | set(on[j])); L |= {l for l in range(len(code)) if comment(l) and l + 1 in L and tag[l]}
            on[j] = sorted(L); via[j] = sorted({q for i in range(a, b) if ev[i][2] == 'l' for q in M.lines[i]} - L)
        if new != cuts: MOVED[0] = [(j, a, b) for j, (a, b) in enumerate(zip(cuts, new)) if a != b]; best = rest(on, via, new, best[3])
    on, via, cuts, bad, drawn, fit, told, hit, all_, gap, sure = best; wrong += bad; off = tells(cuts)
    told = [L if j in (0, len(steps) - 1) else [t for t in L if t[1] != '↩' or t[0] not in ('find', '__lt__', 'next_letter', 'options', 'patterns', 'neighbors', 'order', 'entry', 'zeros') and meant(t[2], steps[j])] for j, L in enumerate(told)]
    hide = {a for k, L in notes.get(-1, []) if k == 'hide' for a in L}; told = [[t for t in L if t[0].split('[')[0] not in hide] for L in told]
    for j, x in off.items(): gap[j] = gap.get(j, []) + x
    wrong += odd(steps, told, watch, drawn, {a for k, L in notes.get(-1, []) if k == 'fine' for a in L})
    late = lists(steps, cuts, after)
    for w, x, (_, off) in zip(watch, drawn, fit):
        if w[4] and not any(l.startswith(w[4].lstrip('~')) for s in steps for l, _ in s[3]): wrong.append(f'shapes.txt: there is no old drawing “{w[4]}”')
        if not any(s['now'] for s in x['steps']): wrong.append(f'shapes.txt: {w[1]} is always empty')
        for j in off:
            wrong.append(f"step {j}: the panel “{w[4]}” says {next((c for l, c in steps[j][3] if l.startswith(w[4])), None)}, and {w[1]} has {[r[1:3] for r in x['steps'][j]['now']]}")
    return d['id'], (on, via), wrong, len(ev), (drawn, told, hit, all_, gap, sure, late)

def kept(job):
    """With KEEP=<a folder>, a page that didn't change since the last run isn't worked out again."""
    to = os.environ.get('KEEP')
    if not to: return solve(job)
    to = os.path.join(to, hashlib.sha1((repr(job) + CODE[0]).encode()).hexdigest())
    if os.path.exists(to): return pickle.load(open(to, 'rb'))
    r = solve(job); pickle.dump(r, open(to, 'wb')); return r
CODE = [open(os.path.join(HERE, f), encoding='utf8').read() for f in ('steps.py', 'judge.py')]; CODE = [''.join(CODE)]

def odd(steps, told, watch, drawn, fine):
    """Reads each step like a reader does: do the text, the line below it and the stack say the same thing? Returns what doesn't fit together."""
    m = lambda x: re.sub(r'\s+', '', str(x).replace('−', '-').strip('.')); out = []
    words = lambda t: {m(w) for w in WORD.findall(re.sub('[*`“”‘"]', ' ', t))}; bold = lambda t: words(' '.join(re.findall(r'\*\*(.+?)\*\*', t)))
    seen = [{(str(x[0]), m(x[-1])) for x in s[2]} | {(l, m(c[-1])) for l, L in s[3] for c in L if c} for s in steps]
    for j, s in enumerate(steps):
        for w, x in zip(watch, drawn):  # a list in the text, like [1, 2], should be the one on the stack
            have = [m(r[1]) for r in x['steps'][j]['now']]; L = [[m(y) for y in t.split(',') if y.strip()] for t in re.findall(r'\[([^\[\]]*)\]', s[1])]
            if w[0] == 'stack' and w[1] not in fine and have not in L and any(set(have) < set(l) for l in L): out.append(f"step {j}: the text says {L[0]}, and {w[1]} has {have}")
        now = words(s[1]) | {v for _, v in seen[j]}; last = bold(steps[j - 1][1]) | {v for _, v in seen[j - 1] - (seen[j - 2] if j > 1 else set())} if j else set()
        for name, a, b in told[j]:
            if name.split('[')[0] in fine or a == '…' or j == len(steps) - 1: continue
            if b in ('True', 'False'):
                if a == '↩' and '[' not in name and mood(s[1]) not in (None, b == 'True') and name not in ('insert', 'book'): out.append(f'step {j}: {name} says {b}, and the text doesn’t')
                continue
            if a == '↩' or not (isinstance(b, list) or re.search(r'[\[.]', name)): continue
            for v in map(m, b if isinstance(b, list) else [b]):
                if len(v) > 1 and v not in now and v in last and not set(re.split(r'[,()]+', v)) & now: out.append(f'step {j}: {name} gets {v} here, but the step before talks about it')
    return out
def shapes():
    out, slug = {}, ''
    for line in open(os.path.join(HERE, 'shapes.txt'), encoding='utf8').read().split('\n'):
        if line.startswith('## '): slug = line[3:]; continue
        if not line or line[0] == '#': continue
        page, what, show, note, old = [w.strip() for w in line.split(' |')]; page = f'{slug}/{page}'; kind, name = what.split()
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
            if kind in ('fine', 'split', 'old', 'hide'): notes.setdefault(-1, []).append((kind, a))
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
    with Pool() as pool: found = pool.map(kept, [(d, *how.get(d['id'], ('', {})), draw.get(d['id'], ())) for d in pages], 2)
    full = {}
    for d, (id_, lines, wrong, n, drawn) in zip(pages, found):
        for w in wrong: bad += 1; print(f'{id_}: {w}')
        if lines: out[id_] = {'sum': total(d), 'on': lines[0], 'via': lines[1]}
        if drawn: full[id_] = {'sum': out[id_]['sum'], **({'list': drawn[0]} if drawn[0] else {}), 'said': drawn[1]}
        if drawn and os.environ.get('LATE'): [print(f'{id_} {j}: {x}') for j, L in sorted(drawn[6].items()) for x in L]
        if only and lines:
            print(f"\nPICTURE {drawn[2]:.1f} of {drawn[3]} {drawn[4]}")
            print(f"\n{id_}   {how.get(id_, ('',))[0] or d.get('test')}   ({n} lines ran)")
            for k, l in enumerate(d['code']): print(f"{k:3} {l[0]:70}{l[1] if len(l) > 1 else ''}")
            for j, s in enumerate(d['steps']): print(f"{j:3} {drawn[1][j]}\n    {s[0]:7}{lines[0][j]}{'  on the way ' + str(lines[1][j]) if lines[1][j] else ''}   {s[1][:110]}")
    print(f'{len(out)} pages, {sum(len(x["on"]) for x in out.values())} steps, {bad} to fix')
    if os.environ.get('FIT'): json.dump({d['id']: list(x[4][2:]) for d, x in zip(pages, found) if x[4]}, open(os.environ['FIT'], 'w'))
    if os.environ.get("OUT"): json.dump(out, open(os.environ["OUT"], "w"))
    if bad and not only and not os.environ.get('ANYWAY'): sys.exit(1)
    if only:
        for id_, x in full.items():
            for b in x.get('list', []): print(f"\n{id_}: {b['kind']} {b['name']}"); [print(f'{j:3} {s}') for j, s in enumerate(b['steps'])]
    else:
        json.dump(out, open(os.path.join(HERE, 'steps.json'), 'w'), separators=(',', ':'))
        json.dump(full, open(os.path.join(HERE, 'shapes.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
