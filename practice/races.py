"""Makes races.json: how many steps the slow way and the better way need for the same input, in up to three sizes.

python3 practice/races.py (after a change to a solution or to a slow.txt; run slowways.py first)
python3 practice/races.py 1 53 -v (only looks at these problems, and doesn't write anything)

Both codes really run, and must give the same answer. A step is one line of code. A line that reads a whole list, like
sorted(nums) or x in nums, counts one step for each element that it reads, so no work is hidden."""
import ast, collections, copy, hashlib, heapq, json, math, os, random, signal, subprocess, sys
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, HERE); sys.setrecursionlimit(20000)
import judge

# ---------- counting ----------
count = 0
def add(n): global count; count += n
def size(x): return len(x) if hasattr(x, '__len__') and not isinstance(x, type) else 0
def items(x):
    for y in x: add(1); yield y
def test(x): add(1); return x
def step(): add(1)
def inside(x, y):
    if isinstance(y, (list, tuple, collections.deque)):
        for i, z in enumerate(y):
            if z is x or z == x: add(i + 1); return True
        add(len(y)); return False
    if isinstance(y, str): r = y.find(x); add(r + len(x) if r >= 0 else len(y)); return r >= 0
    return x in y
def same(x, y):
    if isinstance(x, (str, list, tuple)) and type(x) is type(y): add(next((i for i, (a, b) in enumerate(zip(x, y)) if a != b), min(len(x), len(y))))
    return x == y
def cut(x, s): r = x[s]; add(size(r)); return r
def join(op, x, y):
    r = x + y if op == '+' else x * y
    if isinstance(r, (list, str, tuple)): add(len(r))
    return r
def log(n): return max(1, math.ceil(math.log2(n + 1)))
READS = {'sum', 'max', 'min', 'list', 'set', 'dict', 'tuple', 'frozenset', 'Counter', 'deque', 'join', 'split', 'heapify', 'extend', 'update', 'map', 'fromkeys', 'any', 'all', 'accumulate', 'int', 'reduce'}
WHOLE = {'count', 'copy', 'reverse', 'replace', 'find', 'lower', 'upper', 'zfill', 'strip', 'insert', 'startswith', 'isalnum'}
def call(f, *a, **k):
    name = getattr(f, '__name__', ''); me = getattr(f, '__self__', None)
    if type(f).__name__ == 'function' and f.__code__.co_filename == 'your code' or isinstance(f, type) and f.__module__ == 'solution': return f(*a, **k)
    if name == 'sorted': n = size(a[0]) or None; r = f(*a, **k); n = n or len(r); add(n * log(n)); return r
    if name == 'sort': add(len(me) * log(len(me)))
    elif name in ('heappush', 'heappop', 'heapreplace', 'heappushpop', 'bisect_left', 'bisect_right', 'bisect'): add(log(len(a[0])))
    elif name in ('nlargest', 'nsmallest'): add(size(a[1]) * log(a[0]))
    elif name in ('index', 'remove'): r = f(*a) if name == 'index' else None; add(r + 1 if name == 'index' else (list(me).index(a[0]) + 1 if isinstance(me, (list, collections.deque)) else 1)); return r if name == 'index' else f(*a)
    elif name == 'pop' and isinstance(me, list) and a: add(len(me) - (a[0] if a[0] >= 0 else len(me) + a[0]))
    elif name == 'str' and a: r = f(*a); add(len(r)); return r
    elif name == 'bin': r = f(*a); add(len(r)); return r
    elif name in WHOLE and size(me): add(len(me))
    elif name in READS: add(sum(map(size, a)))
    return f(*a, **k)
class Count(ast.NodeTransformer):
    def do(self, name, *a): return ast.Call(ast.Name(name, ast.Load()), list(a), [])
    def body(self, b): return [y for x in b for y in ([ast.Expr(self.do('_step')), x] if not isinstance(x, (ast.While, ast.FunctionDef, ast.ClassDef, ast.Nonlocal, ast.Global, ast.Import, ast.ImportFrom)) else [x])]
    def generic_visit(self, n):
        super().generic_visit(n)
        for f in ('body', 'orelse'):
            if isinstance(getattr(n, f, None), list) and not isinstance(n, (ast.Module, ast.ClassDef)): setattr(n, f, self.body(getattr(n, f)))
        if isinstance(n, ast.While): n.test = self.do('_test', n.test)
        if isinstance(n, (ast.For, ast.comprehension)): n.iter = self.do('_items', n.iter)
        return n
    def visit_Compare(self, n):
        self.generic_visit(n)
        if len(n.ops) != 1: return n
        op, x, y = n.ops[0], n.left, n.comparators[0]
        if isinstance(op, ast.In): return self.do('_inside', x, y)
        if isinstance(op, ast.NotIn): return ast.UnaryOp(ast.Not(), self.do('_inside', x, y))
        if isinstance(op, ast.Eq): return self.do('_same', x, y)
        if isinstance(op, ast.NotEq): return ast.UnaryOp(ast.Not(), self.do('_same', x, y))
        return n
    def visit_Call(self, n):
        self.generic_visit(n)
        if isinstance(n.func, ast.Name) and (n.func.id == 'super' or n.func.id[0] == '_'): return n
        return ast.Call(ast.Name('_call', ast.Load()), [n.func, *n.args], n.keywords)
    def visit_Subscript(self, n):
        self.generic_visit(n)
        if isinstance(n.slice, ast.Slice) and isinstance(n.ctx, ast.Load): s = n.slice; return self.do('_cut', n.value, self.do('slice', *[x or ast.Constant(None) for x in (s.lower, s.upper, s.step)]))
        return n
    def visit_BinOp(self, n):
        self.generic_visit(n)
        return self.do('_join', ast.Constant('+' if isinstance(n.op, ast.Add) else '*'), n.left, n.right) if isinstance(n.op, (ast.Add, ast.Mult)) else n
def ready(code, n):
    g = judge.start(); g = {**g, '_step': step, '_test': test, '_items': items, '_inside': inside, '_same': same, '_cut': cut, '_join': join, '_call': call}
    if n == 146: g['Node'] = judge.Pair
    exec(compile(ast.fix_missing_locations(Count().visit(ast.parse(code))), 'your code', 'exec'), g); return g

# ---------- the inputs: number: (sizes, name, input) ----------
r = random.Random(7)
def ints(n, top=1000): return [r.randint(1, top) for _ in range(n)]
def apart(n): return r.sample(range(10 * n), n)
def mix(x): x = list(x); r.shuffle(x); return x
def letters(n, abc='abcdefghijklmnopqrstuvwxyz'): return ''.join(r.choice(abc) for _ in range(n))
def cycle(n, abc='abcdefghijklmnopqrstuvwxyz'): return (abc * (n // len(abc) + 1))[:n]
def words(n, k=5, abc='abcdef'):
    out = {}
    while len(out) < n: out[letters(k, abc)] = 1
    return list(out)
def pair(n): return [4 * x for x in range(1, n - 1)] + [4 * n + 1, 4 * n + 5]
def right_chain(x): return [y for v in x for y in (v, None)][:-1] if not x else [x[0], *[y for v in x[1:] for y in (None, v)]]
def bst(x):
    root = None
    for v in x:
        new = judge.TreeNode(v)
        if not root: root = new; continue
        at = root
        while True:
            side = 'left' if v < at.val else 'right'
            if not getattr(at, side): setattr(at, side, new); break
            at = getattr(at, side)
    return judge.from_tree(root)
def square(n, f):
    s = math.isqrt(n); assert s * s == n; return [[f(y, x, s) for x in range(s)] for y in range(s)]
def border(y, x, s): return 'X' if y in (0, s - 1) or x in (0, s - 1) else 'O'
A, M, B, F, C = (100, 200, 400), (50, 100, 200), (100, 1000, 10000), (10, 15, 20), (16, 64, 144)
inf = math.inf
RACES = {
    217: (A, 'numbers', lambda n: [apart(n)]),
    242: (A, 'letters', lambda n: (lambda s: [s, ''.join(mix(s))])(letters(n))),
    1: (A, 'numbers', lambda n: [pair(n), 8 * n + 6]),
    49: (M, 'words', lambda n: [words(n)]),
    347: (A, 'numbers', lambda n: [mix([*range(n - 8), *[1] * 5, *[2] * 3]), 2]),
    238: (A, 'numbers', lambda n: [[r.choice([1, 2, -1]) for _ in range(n)]]),
    36: ((81,), 'cells', lambda n: [[list(x) for x in '53..7.... 6..195... .98....6. 8...6...3 4..8.3..1 7...2...6 .6....28. ...419..5 ....8..79'.split()]]),
    128: (M, 'numbers', lambda n: [mix(range(n))]),
    125: (A, 'letters', lambda n: (lambda s: [s + s[::-1]])(letters(n // 2))),
    167: (A, 'numbers', lambda n: [pair(n), 8 * n + 6]),
    15: ((20, 40, 80), 'numbers', lambda n: [[r.randint(-n, n) for _ in range(n)]]),
    11: (A, 'walls', lambda n: [ints(n)]),
    42: (A, 'bars', lambda n: [ints(n, 100)]),
    20: (M, 'brackets', lambda n: ['(' * (n // 2) + ')' * (n // 2)]),
    155: (A, 'calls', lambda n: [*[f'push {x}' for x in ints(n // 2)], *['getMin'] * (n // 2)]),
    150: ((51, 101, 201), 'tokens', lambda n: [['1'] * ((n + 1) // 2) + ['+'] * (n // 2)]),
    22: ((3, 5, 7), 'pairs of brackets', lambda n: [n]),
    739: (A, 'days', lambda n: [[*range(n, 0, -1)]]),
    853: (M, 'cars', lambda n: [10 ** 6, apart(n), ints(n)]),
    84: (A, 'bars', lambda n: [[5] * n]),
    121: (A, 'days', lambda n: [ints(n)]),
    3: (A, 'letters', lambda n: [cycle(n)]),
    424: (A, 'letters', lambda n: [letters(n, 'AB'), n // 2]),
    567: (A, 'letters', lambda n: ['a' * (n // 4) + 'b', 'a' * n]),
    76: (M, 'letters', lambda n: [cycle(n - 1, 'ab') + 'z', 'abz']),
    239: (A, 'numbers', lambda n: [ints(n), n // 4]),
    704: (B, 'numbers', lambda n: [[*range(n)], n - 1]),
    74: (B, 'cells', lambda n: [[[*range(y, y + 10)] for y in range(0, n, 10)], n - 1]),
    875: (B, 'bananas on the largest pile', lambda n: [[n, n // 2, n // 3], 3]),
    153: (B, 'numbers', lambda n: [[*range(1, n), 0]]),
    33: (B, 'numbers', lambda n: [[*range(1, n), 0], 0]),
    4: (B, 'numbers', lambda n: [[*range(0, n, 2)], [*range(1, n, 2)]]),
    981: ((50, 200, 800), 'saved values', lambda n: [*[f'set mood m{t} {t}' for t in range(1, n + 1)], *[f'get mood {r.randint(1, n)}' for _ in range(20)]]),
    206: (A, 'nodes', lambda n: [ints(n)]),
    21: (A, 'nodes', lambda n: [sorted(ints(n // 2)), sorted(ints(n // 2))]),
    143: (A, 'nodes', lambda n: [ints(n)]),
    19: (A, 'nodes', lambda n: [ints(n), 5]),
    138: ((20, 40, 80), 'nodes', lambda n: [[[x, r.randrange(n)] for x in ints(n)]]),
    2: (A, 'digits', lambda n: [[*[r.randint(0, 9) for _ in range(n - 1)], 9], [*[r.randint(0, 9) for _ in range(n - 1)], 9]]),
    141: (A, 'nodes', lambda n: [ints(n), None]),
    287: (A, 'numbers', lambda n: [[*range(1, n), n // 2]]),
    146: ((25, 50, 100), 'places', lambda n: [n, *[f'put {i} v{i}' for i in range(3 * n)]]),
    23: ((10, 20, 40), 'lists', lambda n: [[sorted(ints(10)) for _ in range(n)]]),
    25: (A, 'nodes', lambda n: [ints(n), 3]),
    543: (M, 'nodes', lambda n: [right_chain([*range(n)])]),
    110: ((63, 127, 255), 'nodes', lambda n: [[*range(n)]]),
    235: (M, 'nodes', lambda n: [right_chain([*range(n)]), n - 2, n - 1]),
    102: (M, 'nodes', lambda n: [right_chain([*range(n)])]),
    1448: (M, 'nodes', lambda n: [right_chain([*range(n)])]),
    98: (M, 'nodes', lambda n: [right_chain([*range(n)])]),
    230: (A, 'nodes', lambda n: [bst(mix(range(n))), 3]),
    105: (M, 'nodes', lambda n: [[*range(n, 0, -1)], [*range(1, n + 1)]]),
    124: (M, 'nodes', lambda n: [right_chain([*range(1, n + 1)])]),
    703: (A, 'numbers', lambda n: [3, ints(n // 2), *[f'add {x}' for x in ints(n // 2)]]),
    1046: (M, 'stones', lambda n: [ints(n)]),
    973: (A, 'points', lambda n: [[[i * 7, 3] for i in mix(range(n))], 5]),
    215: (A, 'numbers', lambda n: [ints(n), 5]),
    621: ((4, 6, 8), 'tasks', lambda n: [[*'AAABBCDE'[:n]], 2]),
    355: (A, 'tweets', lambda n: [*[f'post {i % 10} t{i}' for i in range(n)], *[f'follow 1 {i}' for i in (2, 3, 4)], *['feed 1'] * 10]),
    295: (M, 'numbers', lambda n: [y for x in ints(n) for y in (f'add {x}', 'median')]),
    39: ((8, 11, 14), 'as the target', lambda n: [[2, 3, 5], n]),
    40: ((8, 12, 16), 'numbers', lambda n: [ints(n, 9), 10]),
    90: ((6, 9, 12), 'numbers', lambda n: [[i // 3 for i in range(n)]]),
    79: ((4, 6, 8), 'letters in the word', lambda n: [[[*'ABCD'], [*'HGFE'], [*'IJKL'], [*'PONM']], 'PONMLKJIHGFE'[:n]]),
    131: ((8, 12, 16), 'letters', lambda n: [cycle(n, 'abcacb')]),
    51: ((3, 4, 5), 'queens', lambda n: [n]),
    208: (M, 'words', lambda n: (lambda w: [*[f'insert {x}' for x in w[:n]], *[f'search {x}' for x in w[n:]]])(words(2 * n))),
    211: (M, 'words', lambda n: (lambda w: [*[f'add {x}' for x in w[:n]], *[f'search {x[:2]}.{x[3:]}' for x in w[n:]]])(words(2 * n, 6))),
    212: ((25, 50, 100), 'words', lambda n: [square(16, lambda *_: letters(1, 'abcdef')), words(n, 4)]),
    200: (C, 'cells', lambda n: [square(n, lambda *_: '1')]),
    286: (C, 'cells', lambda n: [square(n, lambda y, x, s: 0 if y == x == 0 else inf)]),
    994: (C, 'cells', lambda n: [square(n, lambda y, x, s: 2 if y == x == 0 else 1)]),
    417: (C, 'cells', lambda n: [square(n, lambda *_: 5)]),
    130: (C, 'cells', lambda n: [square(n, border)]),
    207: ((4, 6, 8), 'courses', lambda n: [n, [[i, (i + 1) % n] for i in range(n)]]),
    210: ((4, 6, 8), 'courses', lambda n: [n, [[i, i + 1] for i in range(n - 1)]]),
    261: ((25, 50, 100), 'nodes', lambda n: [n, [[i, i + 1] for i in range(n - 1)]]),
    323: ((25, 50, 100), 'nodes', lambda n: [n, [[i, i + 1] for i in range(n - 1)]]),
    684: ((25, 50, 100), 'nodes', lambda n: [[[1, 2], [2, 3], [1, 3], *[[i, i + 1] for i in range(3, n)]]]),
    127: ((25, 50, 100), 'words', lambda n: ['aaaa', 'dddd', list(dict.fromkeys(['aaab', 'aabb', 'abbb', 'bbbb', 'bbbd', 'bbdd', 'bddd', 'dddd', *words(n, 4, 'abcd')]))[:n]]),
    70: (F, 'stairs', lambda n: [n]),
    746: (F, 'stairs', lambda n: [ints(n, 50)]),
    198: (F, 'houses', lambda n: [ints(n, 50)]),
    213: (F, 'houses', lambda n: [ints(n, 50)]),
    5: ((20, 40, 80), 'letters', lambda n: ['a' * n]),
    647: ((20, 40, 80), 'letters', lambda n: ['a' * n]),
    91: (F, 'digits', lambda n: ['1' * n]),
    322: (F, 'to pay', lambda n: [[1, 3, 4], n]),
    152: (M, 'numbers', lambda n: [[r.choice([1, 2, -1]) for _ in range(n)]]),
    139: ((8, 12, 16), 'letters', lambda n: ['a' * (n - 1) + 'b', ['a', 'aa', 'aaa']]),
    300: ((8, 12, 16), 'numbers', lambda n: [[*range(n)]]),
    416: ((8, 12, 16), 'numbers', lambda n: [[2] * (n - 1) + [4]]),
    57: (A, 'intervals', lambda n: [[[10 * i, 10 * i + 5] for i in range(n)], [5 * n, 5 * n + 12]]),
    56: (M, 'intervals', lambda n: [mix([10 * i, 10 * i + 5] for i in range(n))]),
    435: (M, 'intervals', lambda n: [mix([10 * i, 10 * i + 10] for i in range(n))]),
    252: (M, 'meetings', lambda n: [mix([10 * i, 10 * i + 5] for i in range(n))]),
    253: (M, 'meetings', lambda n: [[[a, a + r.randint(1, 50)] for a in ints(n)]]),
    1851: (M, 'intervals and questions', lambda n: [[[a, a + r.randint(1, 50)] for a in ints(n)], ints(n)]),
    53: (M, 'numbers', lambda n: [[r.randint(-9, 9) for _ in range(n)]]),
    55: (M, 'places', lambda n: [[n] * n]),
    45: (M, 'places', lambda n: [[n // 4] * n]),
    134: (M, 'stations', lambda n: [[1] * (n - 2) + [0, 2], [1] * n]),
    846: ((40, 80, 160), 'cards', lambda n: [mix(range(n)), 4]),
    1899: ((8, 12, 16), 'triplets', lambda n: [[[1, 1, 1]] * n, [2, 2, 2]]),
    763: (M, 'letters', lambda n: [cycle(n)]),
    678: ((4, 7, 10), 'brackets', lambda n: ['*' * (n - 1) + '(']),
    62: ((4, 7, 10), 'rows and columns', lambda n: [n, n]),
    1143: ((6, 10, 14), 'letters in each text', lambda n: ['a' * n, 'a' * n]),
    309: ((6, 10, 14), 'days', lambda n: [ints(n, 20)]),
    494: ((6, 10, 14), 'numbers', lambda n: [[1] * n, 0]),
    97: ((8, 12, 16), 'letters', lambda n: ['a' * (n // 2), 'a' * (n // 2), 'a' * (n - 1) + 'b']),
    329: ((16, 25, 36), 'cells', lambda n: [square(n, lambda y, x, s: y + x)]),
    115: ((8, 12, 16), 'letters', lambda n: ['a' * n, 'a' * (n // 2)]),
    72: ((3, 5, 7), 'letters in each word', lambda n: ['a' * n, 'b' * n]),
    312: ((3, 5, 7), 'balloons', lambda n: [ints(n, 9)]),
    10: ((2, 4, 6), 'stars', lambda n: ['a' * 8, 'a*' * n + 'b']),
    743: ((20, 40, 80), 'nodes', lambda n: [[[i, i + 1, 1] for i in range(n - 1, 0, -1)], n, 1]),
    332: ((4, 6, 8), 'tickets', lambda n: [(lambda p: mix([a, b] for a, b in zip(p, p[1:])))(['JFK', *[c * 3 for c in 'IHGFEDCBA'[:n]]])]),
    1584: ((15, 30, 60), 'points', lambda n: [[[a, b] for a, b in zip(apart(n), apart(n))]]),
    778: ((16, 36, 100), 'cells', lambda n: (lambda v: [square(n, lambda y, x, s: v[y * s + x])])(mix(range(n)))),
    269: ((4, 6, 8), 'letters', lambda n: [[*'hgfedcba'[-n:]]]),
    787: ((6, 9, 12), 'cities', lambda n: [n, [[a, b, r.randint(1, 50)] for a in range(n) for b in range(a + 1, n)], 0, n - 1, n - 2]),
    136: ((51, 101, 201), 'numbers', lambda n: [[*mix([*range(1, n // 2 + 1)] * 2), 0]]),
    191: ((8, 16, 31), 'bits', lambda n: [2 ** (n - 1) + 1]),
    338: (A, 'as the last number', lambda n: [n]),
    190: ((32,), 'bits', lambda n: [2965421783]),
    268: (A, 'numbers', lambda n: [mix(range(n))]),
    371: (B, 'to add', lambda n: [11, n]),
    7: ((3, 6, 9), 'digits', lambda n: [int('123456789'[:n])]),
    48: (C, 'cells', lambda n: [square(n, lambda y, x, s: y * s + x)]),
    54: (C, 'cells', lambda n: [square(n, lambda y, x, s: y * s + x)]),
    73: (C, 'cells', lambda n: [square(n, lambda *_: 0)]),
    202: ((2,), 'as the start', lambda n: [n]),
    66: (B[:2] + (4000,), 'digits', lambda n: [[9] * n]),
    50: (B, 'as the power', lambda n: [1.0001, n]),
    43: ((10, 20, 40), 'digits in each number', lambda n: ['7' * n, '8' * n]),
    2013: ((10, 20, 40), 'points', lambda n: [*[f'add {x} {y}' for x, y in zip(ints(n, 6), ints(n, 6))], *['count 3 3', 'count 2 4', 'count 1 1']]),
}

class TooSlow(Exception): pass
def ring(*_): raise TooSlow
def run(job):
    global count
    n, name, slow, better = job; sizes, what, make = RACES[n]; r.seed(n); rows, bad = [], []
    for s in sizes:
        x = make(s); got = []; steps = []
        for code in (slow, better):
            count = 0; random.seed(n); signal.signal(signal.SIGALRM, ring); signal.setitimer(signal.ITIMER_REAL, 40)
            try: got.append(judge.plain(judge.call(n, name, ready(code, n), copy.deepcopy(x)))); steps.append(count)
            except TooSlow: bad.append(f'{n}: too slow with {s}'); got.append(None); steps.append(0)
            except Exception as e: bad.append(f'{n}, {s}: {type(e).__name__}: {e}'); got.append(None); steps.append(0)
            finally: signal.setitimer(signal.ITIMER_REAL, 0)
        if not bad and not judge.right(n, x, *got): bad.append(f'{n}, {s}: the slow way says {str(got[0])[:80]}, and the better one says {str(got[1])[:80]}')
        rows.append([s, *steps])
    return n, {'what': what, 'rows': rows, 'sum': hashlib.sha1(f'{slow}\n{better}'.encode()).hexdigest()[:10]}, bad

if __name__ == '__main__':
    # Python shuffles sets of texts differently each time. With a fixed seed, the steps stay the same.
    if os.environ.get('PYTHONHASHSEED') != '0': os.execve(sys.executable, [sys.executable, *sys.argv], {**os.environ, 'PYTHONHASHSEED': '0'})
    only = {int(a) for a in sys.argv[1:] if a.isdigit()}; CASES = json.load(open(os.path.join(HERE, 'cases.json')))
    CODES = json.loads(subprocess.run(['node', os.path.join(ROOT, 'build.js'), '--codes'], capture_output=True, text=True, check=True).stdout); better = {c['n']: c['code'] for c in CODES if c.get('nc')}; jobs, wrong = [], []
    for slug in sorted(os.listdir(os.path.join(ROOT, 'topics'))):
        for n, x in json.load(open(os.path.join(ROOT, 'topics', slug, 'slow.json'))).items():
            if n == 'sum' or only and int(n) not in only: continue
            if int(n) in RACES: jobs.append((int(n), CASES[n]['name'], '\n'.join(a for a, _ in x['code']), better[int(n)]))
            else: print(f'no race: {n}{" (its slow way is wrong)" if x.get("bad") else ""}')
    with Pool() as pool: done = pool.map(run, jobs, chunksize=1)
    for n, x, bad in done: wrong += bad
    if '-v' in sys.argv or only:
        for n, x, _ in done: print(f'{n:5} {x["what"][:16]:16}', '  '.join(f'{s}: {a:,} | {b:,} = {a / max(1, b):.1f}×' for s, a, b in x['rows']))
    if wrong: print('\n'.join(wrong)); sys.exit(1)
    if not only:
        with open(os.path.join(HERE, 'races.json'), 'w') as f: f.write('{\n' + ',\n'.join(f'"{n}": {json.dumps(x)}' for n, x, _ in done) + '\n}\n')
        print(len(done), 'races')
