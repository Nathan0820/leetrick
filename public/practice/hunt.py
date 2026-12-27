# For the drill “Fix the bug”. runner.js loads it after judge.py, and bugs.py checks it with all the inputs of the site.
# attempt(): is this input allowed, and does the code with the bug give something else than the right one? watch(): every step of the code, with its variables.
import sys

# ---------- which inputs are allowed ----------
class No(Exception): pass
def need_(ok, text):
    if not ok: raise No(text)
def whole(lo=-1000, hi=1000):
    def f(x, a):
        need_(isinstance(x, int) and not isinstance(x, bool), f'`{a}` must be a whole number.')
        need_(x >= lo, f'`{a}` must be at least {lo}.'); need_(x <= hi, f'`{a}` must be at most {hi}.'); return x
    return f
def many(item, least=1, most=20, up=0, once=0, word='item'):
    def f(x, a):
        need_(isinstance(x, list), f'`{a}` must be a list, like `[1, 2]`.'); need_(len(x) >= least, f'`{a}` needs at least {least} {word}{"s" * (least > 1)}.'); need_(len(x) <= most, f'`{a}` is too long. Up to {most} {word}s are enough to show a bug.')
        x = [item(y, f'{a}[{i}]') for i, y in enumerate(x)]
        if up: need_(x == sorted(x), f'`{a}` must be sorted.')
        if once: need_(all(y not in x[:i] for i, y in enumerate(x)), f'In `{a}`, nothing may be there twice.')
        return x
    return f
def nums(least=1, lo=-1000, hi=1000, **k): return many(whole(lo, hi), least, word='number', **k)
LOWER, UPPER = string.ascii_lowercase, string.ascii_uppercase
def text(letters=LOWER, least=1, most=20, says='lowercase letters'):
    def f(x, a):
        need_(isinstance(x, str), f'`{a}` must be a text, like `"abc"`.'); need_(len(x) >= least, f'`{a}` mustn’t be empty.'); need_(len(x) <= most, f'`{a}` is too long. Up to {most} characters are enough to show a bug.')
        need_(letters is None and x.isprintable() or letters is not None and all(c in letters for c in x), f'In `{a}`, only {says} are allowed.'); return x
    f.text = 1; return f
def grid(cell, most=6, square=0):
    def f(x, a):
        need_(isinstance(x, list) and x, f'`{a}` must be a list of rows, like `[[1, 2], [3, 4]]`.')
        x = [list(r) if isinstance(r, str) else r for r in x]; need_(all(isinstance(r, list) and r for r in x), f'Each row of `{a}` must be a list.')
        need_(len(x) <= most and len(x[0]) <= most, f'`{a}` is too big. Up to {most} rows and columns are enough to show a bug.'); need_(len({len(r) for r in x}) == 1, f'All rows of `{a}` must be equally long.'); need_(not square or len(x) == len(x[0]), f'`{a}` must have as many rows as columns.')
        return [[cell(y, f'{a}[{i}][{j}]') for j, y in enumerate(r)] for i, r in enumerate(x)]
    return f
def one_of(*all_):
    def f(x, a): need_(any(x == y and type(x) is type(y) for y in all_), f'`{a}` must be ' + ' or '.join(f'`{json.dumps(y) if y != math.inf else "inf"}`' for y in all_) + '.'); return x
    return f
def tree(least=0):
    def f(x, a):
        need_(isinstance(x, list), f'`{a}` must be a list, like `[1, 2, 3]`.'); need_(len(x) <= 31, f'`{a}` is too big. Up to 31 places are enough to show a bug.'); need_(x or not least, f'`{a}` needs at least one node.')
        for i, y in enumerate(x): y is None or whole()(y, f'{a}[{i}]')
        if x:
            need_(x[0] is not None, f'The first number of `{a}` is the root, so it can’t be None.'); room = 1
            for y in x: need_(room > 0, f'In `{a}`, the last numbers have no parent.'); room += 1 if y is not None else -1
        return x
    return f
def pair(lo=0, hi=1000, size=2, last=None, strict=0):
    def f(x, a):
        need_(isinstance(x, list) and len(x) == size, f'`{a}` must be a list of {size} numbers.'); x = [(last if last and i == size - 1 else whole(lo, hi))(y, f'{a}[{i}]') for i, y in enumerate(x)]
        if strict: need_(x[0] < x[1] or strict == 2 and x[0] == x[1], f'In `{a}`, the start must come before the end.')
        return x
    return f
SPAN, SPAN2 = pair(strict=1), pair(strict=2)
def anything(x, a): return x
def nested(root):  # the values in the order of the tree, from left to right
    return [] if root is None else nested(root.left) + [root.val] + nested(root.right)
def search_tree(a): L = nested(to_tree(a)); need_(all(x < y for x, y in zip(L, L[1:])), '`root` must be a search tree: smaller numbers at the left, larger ones at the right, and none of them twice.'); return L
def ways(L, target): return sum(L[i] + L[j] == target for i in range(len(L)) for j in range(i))
def turned(L): need_(len(set(L)) == len(L) and sum(L[i - 1] > L[i] for i in range(len(L))) <= 1, '`nums` must be a sorted list that was turned, like `[4, 5, 1, 2]`, and nothing may be there twice.')
def edges_ok(n, E, first=0, both=1):
    seen = set()
    for a, b, *_ in E:
        need_(first <= a < n + first and first <= b < n + first, f'The numbers of the nodes go from {first} to {n + first - 1}.'); need_(a != b, 'A node can’t have an edge to itself.'); need_((a, b) not in seen, f'The edge from {a} to {b} is there twice.'); seen |= {(a, b), (b, a)} if both else {(a, b)}
def joined(nodes, E):
    todo, seen = [nodes[0]], {nodes[0]}
    while todo:
        x = todo.pop()
        for e in E:
            for a, b in (e[:2], e[1::-1]):
                if a == x and b not in seen: seen.add(b); todo.append(b)
    return len(seen) == len(nodes)
def rpn(L):
    stack = []
    for t in L:
        if re.fullmatch(r'-?\d+', t): stack.append(int(t)); continue
        need_(t in '+-*/' and len(t) == 1, f'`{t}` is neither a number nor one of + - * /.'); need_(len(stack) > 1, f'The `{t}` needs two numbers before it.'); b, a = stack.pop(), stack.pop(); need_(t != '/' or b, 'It mustn’t divide by 0.')
        stack.append({'+': lambda: a + b, '-': lambda: a - b, '*': lambda: a * b, '/': lambda: int(a / b)}[t]())
    need_(len(stack) == 1, 'At the end, exactly one number must be left.')
def build_ok(P, I):
    if not P: return not I
    if P[0] not in I: return False
    k = I.index(P[0]); return build_ok(P[1:k + 1], I[:k]) and build_ok(P[k + 1:], I[k + 1:])
def trip(T):
    out = collections.Counter(a for a, _ in T); into = collections.Counter(b for _, b in T); all_ = set(out) | set(into); d = {x: out[x] - into[x] for x in all_}
    need_('JFK' in out and joined(['JFK'] + sorted(all_ - {'JFK'}), T) and (not any(d.values()) or d['JFK'] == 1 and sorted(d.values()) == [-1] + [0] * (len(d) - 2) + [1]), 'There must be a trip that starts at JFK and uses every ticket.')
def starts(gas, cost):
    n, found = len(gas), 0
    for s in range(n):
        tank = 0
        for k in range(n):
            tank += gas[(s + k) % n] - cost[(s + k) % n]
            if tank < 0: break
        else: found += 1
    return found
def reach(L):
    far = 0
    for i, x in enumerate(L):
        if i > far: return False
        far = max(far, i + x)
    return True

T, W, C, D, digits = text, whole, collections.Counter, text(UPPER, 1, 1, 'single capital letters'), text(string.digits, 1, 12, 'digits')
def small_sum(a, b): need_(b <= 30, '`target` must be at most 30.')
# number: what each input may be, and then what they must have together
RULES = {
    217: [nums(0)], 242: [T(least=0), T(least=0)], 1: [nums(2), W(-2000, 2000), lambda a, t: need_(ways(a, t) == 1, f'Exactly one pair must add up to the target. Here, it’s {ways(a, t)}.')],
    49: [many(T(least=0), word='word')], 347: [nums(), W(1), lambda a, k: (need_(k <= len(C(a)), '`k` can’t be larger than the number of different values.'), need_(k == len(C(a)) or (lambda c: c[k - 1] != c[k])(sorted(C(a).values(), reverse=True)), 'Two numbers are equally frequent here, so there’s more than one right answer.'))],
    271: [many(T(None, 0, 30, 'normal characters'), 0, word='word')], 238: [nums(2, -30, 30, most=12)], 36: [anything, lambda b: need_(len(b) == 9, 'The board needs 9 rows with 9 characters.')], 128: [nums(0)], 125: [T(None, 0, 30, 'normal characters')],
    167: [nums(2, up=1), W(-2000, 2000), lambda a, t: need_(ways(a, t) == 1, f'Exactly one pair must add up to the target. Here, it’s {ways(a, t)}.')], 15: [nums(3, most=12)], 11: [nums(2, 0)], 42: [nums(1, 0)],
    20: [T('()[]{}', says='brackets')], 150: [many(T(string.digits + '+-*/', 1, 4, 'whole numbers and + - * /'), word='token'), rpn], 22: [W(1, 5)], 739: [nums(1, -100, 200)],
    853: [W(1), nums(1, 0, once=1), nums(1, 1), lambda t, p, s: (need_(len(p) == len(s), '`position` and `speed` must be equally long.'), need_(max(p) < t, 'Every car must start before the target.'))], 84: [nums(1, 0)], 121: [nums(1, 0)],
    3: [T(None, 0, 30, 'normal characters')], 424: [T(UPPER, says='capital letters'), W(0)], 567: [T(), T()], 76: [T(LOWER + UPPER, says='letters'), T(LOWER + UPPER, says='letters')], 239: [nums(), W(1), lambda a, k: need_(k <= len(a), '`k` can’t be larger than the list.')],
    4: [nums(0, up=1), nums(0, up=1), lambda a, b: need_(a or b, 'At least one of the lists needs a number.')], 704: [nums(up=1, once=1), W()], 74: [grid(W()), W(), lambda m, t: need_((lambda L: L == sorted(L))(sum(m, [])), 'The numbers must be sorted, row after row.')],
    875: [nums(1, 1), W(1), lambda p, h: need_(h >= len(p), '`h` must be at least the number of piles.')], 153: [nums(), turned], 33: [nums(), W(), lambda a, t: turned(a)],
    206: [nums(0)], 21: [nums(0, up=1), nums(0, up=1)], 143: [nums()], 19: [nums(), W(1), lambda a, n: need_(n <= len(a), '`n` can’t be larger than the list.')],
    138: [many(lambda x, a: (need_(isinstance(x, list) and len(x) == 2, f'`{a}` must have two parts: the value, and the place where the random arrow points to, or None.'), [W()(x[0], a), x[1] if x[1] is None else W(0)(x[1], a)])[1], 0, 10, word='node'), lambda a: need_(all(r is None or r < len(a) for _, r in a), f'The places go from 0 to {len(a) - 1}.')],
    2: [nums(1, 0, 9), nums(1, 0, 9), lambda a, b: need_(all(len(x) == 1 or x[-1] for x in (a, b)), 'The numbers are written backward, so the last digit can’t be 0.')], 141: [nums(), lambda x, a: x if x is None else W(0)(x, a), lambda a, k: need_(k is None or k < len(a), 'The loop must begin at a place of the list, or it’s None.')],
    287: [nums(2, 1), lambda a: (need_(max(a) < len(a), f'With {len(a)} numbers, they go from 1 to {len(a) - 1}.'), need_(sum(v > 1 for v in C(a).values()) == 1, 'Only one number may be there more than once.'))], 23: [many(nums(0, up=1), 0, 8, word='list')], 25: [nums(), W(1), lambda a, k: need_(k <= len(a), '`k` can’t be larger than the list.')],
    226: [tree()], 104: [tree()], 543: [tree(1)], 110: [tree()], 100: [tree(), tree()], 572: [tree(1), tree(1)], 235: [tree(1), W(), W(), lambda r, p, q: need_({p, q} <= set(search_tree(r)) and p != q, '`p` and `q` must be two different numbers of the tree.')], 102: [tree()], 199: [tree()], 1448: [tree(1)], 98: [tree(1)],
    230: [tree(1), W(1), lambda r, k: need_(k <= len(search_tree(r)), '`k` can’t be larger than the tree.')], 105: [nums(once=1), nums(once=1), lambda p, i: need_(sorted(p) == sorted(i) and build_ok(p, i), 'No tree has these two orders.')], 124: [tree(1)], 297: [tree()],
    1046: [nums(1, 1)], 973: [many(pair(-1000), word='point'), W(1), lambda P, k: (need_(k <= len(P), '`k` can’t be larger than the number of points.'), need_(k == len(P) or (lambda d: d[k - 1] != d[k])(sorted(x * x + y * y for x, y in P)), 'Two points are equally far away here, so there’s more than one right answer.'))], 215: [nums(), W(1), lambda a, k: need_(k <= len(a), '`k` can’t be larger than the list.')], 621: [many(D, word='task'), W(0, 20)],
    78: [nums(0, once=1, most=5)], 39: [nums(1, 2, once=1, most=8), W(1), small_sum], 40: [nums(1, 1, most=8), W(1), small_sum], 46: [nums(1, once=1, most=4)], 90: [nums(1, most=5)], 79: [grid(text(LOWER + UPPER, 1, 1, 'single letters'), 5), T(LOWER + UPPER, says='letters', most=10)], 131: [T(most=7)], 17: [T('23456789', 0, 3, 'the digits from 2 to 9')], 51: [W(1, 6)],
    212: [grid(text(most=1, says='single lowercase letters'), 5), many(T(most=5), once=1, most=8, word='word')], 200: [grid(one_of('0', '1'), 8)], 695: [grid(one_of(0, 1), 8)],
    133: [many(many(W(1), 0, 8, once=1, word='neighbor'), 1, 8, word='node'), lambda a: (need_(all(y <= len(a) and y - 1 != i and i + 1 in a[y - 1] for i, x in enumerate(a) for y in x), f'The nodes go from 1 to {len(a)}, and two neighbors must be on each other’s list.'), need_(joined(list(range(1, len(a) + 1)), [(i + 1, y) for i, x in enumerate(a) for y in x]), 'You must be able to get to every node.'))],
    286: [grid(one_of(-1, 0, math.inf))], 994: [grid(one_of(0, 1, 2))], 417: [grid(W(0), 5)], 130: [grid(one_of('X', 'O'))],
    207: [W(1, 12), many(pair(), 0, word='pair'), lambda n, E: edges_ok(n, E, 0, 0)], 210: [W(1, 12), many(pair(), 0, word='pair'), lambda n, E: edges_ok(n, E, 0, 0)], 261: [W(1, 12), many(pair(), 0, word='edge'), edges_ok], 323: [W(1, 12), many(pair(), 0, word='edge'), edges_ok],
    684: [many(pair(1), 3, word='edge'), lambda E: (edges_ok(len(E), E, 1), need_(joined(list(range(1, len(E) + 1)), E), 'It must be a tree with exactly one more edge, so every node has to be connected.'))],
    127: [T(most=6), T(most=6), many(T(most=6), once=1, most=10, word='word'), lambda b, e, L: (need_(b != e, 'The first and the last word must be different.'), need_({len(w) for w in L + [b, e]} == {len(b)}, 'All words must be equally long.'))],
    70: [W(1, 30)], 746: [nums(2, 0)], 198: [nums(1, 0)], 213: [nums(1, 0)], 5: [T(LOWER + UPPER + string.digits, says='letters and digits')], 647: [T()], 91: [digits], 322: [nums(1, 1, once=1, most=6), W(0, 60)], 152: [nums(1, -10, 10, most=12)], 139: [T(), many(T(), once=1, most=8, word='word')], 300: [nums()], 416: [nums(1, 1, 100, most=10)],
    57: [many(SPAN2, 0, 10, word='interval'), SPAN2, lambda L, x: need_(all(a[1] < b[0] for a, b in zip(L, L[1:])), 'The intervals must be sorted, and they mustn’t touch each other.')], 56: [many(SPAN2, 0, 10, word='interval')], 435: [many(SPAN, 0, 10, word='interval')], 252: [many(SPAN, 0, 10, word='interval')], 253: [many(SPAN, 0, 10, word='interval')], 1851: [many(SPAN2, 1, 10, word='interval'), nums(1, 0, most=10)],
    53: [nums()], 55: [nums(1, 0)], 45: [nums(1, 0), lambda a: need_(reach(a), 'You must be able to get to the end.')], 134: [nums(1, 0), nums(1, 0), lambda g, c: (need_(len(g) == len(c), '`gas` and `cost` must be equally long.'), need_(starts(g, c) < 2, 'You could start at more than one place here, so there’s more than one right answer.'))],
    846: [nums(1, 0), W(1), lambda h, k: need_(k <= len(h), '`k` can’t be larger than the hand.')], 1899: [many(pair(1, size=3), word='triplet'), pair(1, size=3)], 763: [T()], 678: [T('()*', says='( ) and *')],
    62: [W(1, 12), W(1, 12)], 1143: [T(most=12), T(most=12)], 309: [nums(1, 0)], 518: [W(0, 40), nums(1, 1, once=1, most=6)], 494: [nums(1, 0, 50, most=9), W()], 97: [T(least=0), T(least=0), T(least=0)], 329: [grid(W(0), 5)], 115: [T(LOWER + UPPER, says='letters', most=12), T(LOWER + UPPER, says='letters', most=12)], 72: [T(least=0, most=12), T(least=0, most=12)], 312: [nums(1, 0, 100, most=7)],
    10: [T(least=0, most=12), T(LOWER + '.*', 0, 12, 'lowercase letters, . and *'), lambda s, p: need_(p[:1] != '*' and '**' not in p, 'Before each `*`, there must be a letter or a dot.')],
    743: [many(pair(0, size=3), 0, word='signal'), W(1, 12), W(1, 12), lambda E, n, k: (edges_ok(n, E, 1, 0), need_(k <= n, f'`k` must be one of the {n} nodes.'))], 332: [many(lambda x, a: (need_(isinstance(x, list) and len(x) == 2, f'`{a}` must have two airports.'), [T(UPPER, 1, 3, 'capital letters')(y, a) for y in x])[1], 1, 10, word='ticket'), trip], 1584: [many(pair(-1000), 1, 10, once=1, word='point')],
    778: [grid(W(0), 5, 1), lambda g: need_(sorted(sum(g, [])) == list(range(len(g) ** 2)), f'Each number from 0 to {len(g) ** 2 - 1} must be there once.')], 269: [many(T(most=8), 1, 10, word='word')],
    787: [W(1, 10), many(pair(0, size=3, last=W(1)), 0, word='flight'), W(0), W(0), W(0, 10), lambda n, E, a, b, k: (edges_ok(n, E, 0, 0), need_(a < n and b < n, f'The cities go from 0 to {n - 1}.'))],
    136: [nums(), lambda a: need_(sorted(C(a).values()) == [1] + [2] * (len(C(a)) - 1), 'One number must be there once, and all the others exactly twice.')], 191: [W(0, 2**31 - 1)], 338: [W(0, 40)], 190: [W(0, 2**32 - 1)], 268: [nums(1, 0, once=1), lambda a: need_(max(a) <= len(a), f'With {len(a)} numbers, they go from 0 to {len(a)}.')], 371: [W(), W()], 7: [W(-2**31, 2**31 - 1)],
    48: [grid(W(), square=1)], 54: [grid(W())], 73: [grid(W())], 202: [W(1, 2**31 - 1)], 66: [nums(1, 0, 9), lambda a: need_(len(a) == 1 or a[0], 'A number doesn’t begin with 0.')], 50: [lambda x, a: (need_(isinstance(x, (int, float)) and not isinstance(x, bool) and abs(x) <= 100, f'`{a}` must be a number between -100 and 100.'), float(x))[1], W(-100, 100), lambda x, n: need_(x or n >= 0, '0 can’t have a negative exponent.')],
    43: [digits, digits, lambda a, b: need_(all(x == '0' or x[0] != '0' for x in (a, b)), 'A number doesn’t begin with 0.')],
}
# The problems with calls: the inputs at the beginning, the words with their inputs, and what must be true for the whole list.
def not_empty(put, out, *look):
    def f(L):
        n = 0
        for w, *_ in L:
            need_(w == put or n, f'Before `{w}`, there must be something to look at. So begin with `{put}`.'); n += (w == put) - (w == out)
    return f
def rising(L): t = [int(x[3]) for x in L if x[0] == 'set']; need_(all(a < b for a, b in zip(t, t[1:])), 'With each `set`, the time must get later.')
N_ = 'number'
CALLS = {155: ([], {'push': [N_], 'pop': [], 'top': [], 'getMin': []}, not_empty('push', 'pop')), 981: ([], {'set': ['key', 'value', 'time'], 'get': ['key', 'time']}, rising),
    146: ([W(1, 10)], {'put': ['key number', 'value'], 'get': ['key number']}, None), 703: ([W(1, 10), nums(0)], {'add': [N_]}, None), 295: ([], {'add': [N_], 'median': []}, not_empty('add', None)),
    355: ([], {'post': ['user number', 'tweet'], 'feed': ['user number'], 'follow': ['who number', 'whom number'], 'unfollow': ['who number', 'whom number']}, lambda L: (need_(all(w not in ('follow', 'unfollow') or a[0] != a[1] for w, *a in L), 'Nobody can follow themselves.'), need_((lambda t: len(t) == len(set(t)))([a[1] for w, *a in L if w == 'post']), 'Each tweet needs its own name.'))),
    208: ([], {'insert': ['word'], 'search': ['word'], 'startsWith': ['word']}, None), 211: ([], {'add': ['word'], 'search': ['word']}, lambda L: need_(all(w != 'add' or '.' not in a for w, a in L), 'A dot is only allowed in `search`.')), 2013: ([], {'add': ['x number', 'y number'], 'count': ['x number', 'y number']}, None)}

def value(node):
    if isinstance(node, (ast.List, ast.Tuple)): return [value(x) for x in node.elts]
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float, str, type(None))): return node.value
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub) and isinstance(x := value(node.operand), (int, float)): return -x
    if isinstance(node, ast.Name) and node.id in ('inf', 'null', 'true', 'false'): return {'inf': math.inf, 'null': None, 'true': True, 'false': False}[node.id]
    raise ValueError
def parse(s, name, raw):
    s = s.strip().translate({0x201c: '"', 0x201d: '"', 0x201e: '"', 0x2018: "'", 0x2019: "'", 0x2212: '-', 0xa0: ' '}); s = re.sub(rf'^{re.escape(name)}\s*=\s*', '', s).rstrip(',;')
    if raw and not (len(s) > 1 and s[0] in '"\'' and s[-1] == s[0]): return s
    need_(s, f'`{name}` is still empty.'); need_(len(s) < 3000, f'`{name}` is too long.')
    try: return value(ast.parse(s, mode='eval').body)
    except (ValueError, SyntaxError, RecursionError, MemoryError): raise No(f'Python can’t read `{name}`. Write it like in the example, with all its brackets, commas and quotes.')
def write(x):
    if isinstance(x, list): return '[' + ', '.join(map(write, x)) + ']'
    return json.dumps(x, ensure_ascii=False) if isinstance(x, str) else repr(x)
def allowed(n, names, fields):
    """The input as the tests write it. It raises No, with a sentence, if the problem doesn't allow it."""
    first, words, last = CALLS.get(n, (RULES.get(n), None, None)); k = len(names); a = [parse(s, m, hasattr(f, 'text')) for s, m, f in zip(fields, names, first)]
    if n == 36:
        b = a[0]; need_(isinstance(b, list) and len(b) == 9, 'The board needs 9 rows.'); need_(all(isinstance(r, (list, str)) and len(r) == 9 and all(isinstance(c, str) and len(c) == 1 and c in '.123456789' for c in r) for r in b), 'Each row needs 9 characters: the digits from 1 to 9, and dots.')
    a = [f(x, m) for x, m, f in zip(a, names, first)]
    if not words:
        for f in first[k:]: f(*a)
        return ', '.join(map(write, a))
    L = [l.strip().strip('"\',') for l in fields[k].replace('\u201c', '"').replace('\u201d', '"').split('\n')]; L = [l.split() for l in L if l]; need_(L, 'Write at least one call.'); need_(len(L) <= 40, 'Up to 40 calls are enough to show a bug.')
    for w, *rest in L:
        need_(w in words, f'`{w}` isn’t one of the calls: ' + ', '.join(f'`{x}`' for x in words) + '.'); need = words[w]; need_(len(rest) == len(need), f'Write it like this: `{" ".join([w] + [x.split(" ")[0] for x in need])}`.' if need else f'`{w}` stands alone.')
        for x, kind in zip(rest, need):
            if kind.endswith(N_): need_(re.fullmatch(r'-?\d{1,4}', x), f'In `{w} {" ".join(rest)}`, the {kind.split(" ")[0]} must be a whole number.')
            elif kind == 'time': need_(re.fullmatch(r'\d{1,4}', x), f'In `{w} {" ".join(rest)}`, the time must be a whole number.')
            elif kind == 'word': need_(re.fullmatch(r'[a-z.]{1,12}' if w == 'search' and n == 211 else r'[a-z]{1,12}', x), f'In `{w} {x}`, only lowercase letters are allowed.')
            else: need_(re.fullmatch(r'\w{1,12}', x), f'In `{w} {" ".join(rest)}`, use letters and digits for the {kind}.')
    if last: last(L)
    if n == 703: need_(len(a[1]) >= a[0] - 1, f'With k = {a[0]}, the list needs at least {a[0] - 1} numbers at the beginning.')
    return ', '.join([write(x) for x in a] + [json.dumps(' '.join(l), ensure_ascii=False) for l in L])

# ---------- run it, and look at every step ----------
class TooLong(Exception): pass
def play(n, name, code, args, most, seed=1, steps=None, keep=300):
    """Runs the code up to a number of steps. With a list for the steps, it writes down up to `keep` of them."""
    g = prepare(code, n); random.seed(seed); count = depth = 0; frames = []; start_of = statements(code) if steps is not None else {}
    def begin(frame, event, arg):
        nonlocal count, depth
        if frame.f_code.co_filename != 'your code' or frame.f_code.co_name[0] == '<': return None
        depth += 1; ended = 0
        if depth > 130: raise RecursionError  # no allowed input needs more, and the browser has less room than Python thinks
        me, last, broke = len(frames), None, False; up = stack[-1] if stack else -1; stack.append(me)
        if steps is not None: frames.append([frame.f_code.co_name, [say(frame.f_locals.get(v), 1) for v in frame.f_code.co_varnames[:frame.f_code.co_argcount] if v != 'self'], up]) if len(steps) < keep else frames.append(None)
        def local(frame, event, arg):
            nonlocal count, depth, last, broke, ended
            count += 1
            if count > most: raise TooLong
            if event == 'line':
                broke = False
                if steps is not None and len(steps) <= keep:
                    at = start_of.get(frame.f_lineno, frame.f_lineno)
                    if at != last and at > 0: steps.append({'l': at - 1, 'f': me, **look(frame)})
                    last = at
            elif event == 'exception': broke = arg[0] not in (StopIteration, GeneratorExit)
            elif event == 'return':
                if not ended: depth -= 1; stack.pop(); ended = 1
                if steps is not None and len(steps) <= keep and not (arg is None and broke) and frame.f_code.co_name != '__init__': steps.append({'l': start_of.get(frame.f_lineno, frame.f_lineno) - 1, 'f': me, **look(frame), 'r': say(arg)})
            return local
        return local
    stack = []; old = sys.gettrace(); sys.settrace(begin)
    try: got = plain(call(n, name, g, read(args)))
    except TooLong: got = {'error': 'slow'}
    except Exception as e:
        sys.settrace(old); x = say_error(e, code); t = e.__traceback__
        while t.tb_next: t = t.tb_next
        got = {'error': x['error'], 'line': x['line'], **({'text': str(e)} if isinstance(e, ValueError) and t.tb_frame.f_code.co_filename != 'your code' and x['line'] is None else {})}
    finally: sys.settrace(old)
    if steps is not None: return got, frames
    return got
def statements(code):
    """Line → the line where its statement begins. A negative one means: nothing to see, like the first line of a function."""
    out = {}
    for x in ast.walk(ast.parse(code)):
        if not isinstance(x, ast.stmt): continue
        body = getattr(x, 'body', None); last = max(x.lineno, body[0].lineno - 1) if body else x.end_lineno
        if isinstance(x, (ast.FunctionDef, ast.ClassDef)):
            for i in range(min([x.lineno] + [d.lineno for d in x.decorator_list]), last + 1): out[i] = -x.lineno
        else:
            for i in range(x.lineno, last + 1): out.setdefault(i, x.lineno)
    return out
def is_node(x): return isinstance(x, (ListNode, Node))
def tag(x): return f'key {x.key}' if isinstance(x, Pair) else str(x.val)
def chain(x):
    out, seen = [], []
    while x is not None and is_node(x):
        if any(x is y for y in seen): out.append(f'{tag(x)} again …'); break
        end = isinstance(x, Pair) and (x.prev is None or x.next is None) and x.key == 0 and x.val == 0; out.append('end' if end else tag(x)); seen.append(x); x = x.next
        if len(out) > 9: out.append('…'); break
    return ' → '.join(out)
def say(x, deep=0):
    """A value, short enough to read."""
    if x is None or isinstance(x, (bool, int)): return repr(x)
    if isinstance(x, float): return repr(round(x, 4))
    if isinstance(x, str): return json.dumps(x if len(x) < 60 else x[:58] + '…', ensure_ascii=False)
    if isinstance(x, TreeNode):
        L = [f'{a} {b.val}' for a, b in (('left', x.left), ('right', x.right)) if isinstance(b, TreeNode)]; return f'node {x.val}' if deep else f'node {x.val} ({", ".join(L) or "no children"})'
    if is_node(x):
        if type(x) is Node and x.neighbors: return f'node {x.val}' + ('' if deep else f' (neighbors {", ".join(str(y.val) for y in x.neighbors)})')
        return f'node {tag(x)}' if deep else chain(x) + ('' if x.next is not None or isinstance(x, Pair) else ' (the last node)')
    if deep > 4: return '…'
    if isinstance(x, (list, tuple, deque, set, frozenset, dict)):
        keys = isinstance(x, dict); L = list(x.items()) if keys else list(x)
        if isinstance(x, (set, frozenset)): L.sort(key=repr)
        if type(x) is list and not deep and 1 < len(L) < 10 and all(type(r) is list and r for r in L) and len({len(r) for r in L}) == 1 and not any(isinstance(y, (list, tuple)) for r in L for y in r): return '\n'.join(say(r, 1) for r in L)
        out = [f'{say(a, deep + 1)}: {say(b, deep + 1)}' if keys else say(a, deep + 1) for a, *b in ([(k, v) for k, v in L[:12]] if keys else [(y,) for y in L[:12]]) for b in [b[0] if b else None]]
        if len(L) > 12: out.append('…')
        a, b = '()' if isinstance(x, tuple) else '[]' if isinstance(x, (list, deque)) else '{}'
        return 'set()' if isinstance(x, (set, frozenset)) and not L else a + ', '.join(out) + (',' if isinstance(x, tuple) and len(L) == 1 else '') + b
    if isinstance(x, range): return repr(x)
    if hasattr(x, '__next__'): return '…'
    return type(x).__name__
def parts(x):
    """What's in a list, a dictionary or a set, one text for each entry, so the page can show which ones came and which ones left."""
    if type(x) in (list, deque, set, frozenset) and len(x) < 21: L = [say(y, 1) for y in (sorted(x, key=repr) if isinstance(x, (set, frozenset)) else x)]
    elif isinstance(x, dict) and len(x) < 21: L = [[say(a, 1), say(b, 1)] for a, b in x.items()]
    else: return None
    return L if len(str(L)) < 700 else None
def kinds(code):
    """Which variables are used as a heap, a stack, a queue or a deque? The code tells: heappush(x, …), x = deque(…), or x.append(…) with x.pop()."""
    name = lambda n: n.id if isinstance(n, ast.Name) else f'self.{n.attr}' if isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id == 'self' else None
    out, does = {}, {}
    for x in ast.walk(ast.parse(code)):
        if isinstance(x, ast.Call):
            f = x.func
            if isinstance(f, (ast.Name, ast.Attribute)) and (getattr(f, 'id', None) or f.attr) in ('heappush', 'heappop', 'heapify', 'heappushpop', 'heapreplace') and x.args and name(x.args[0]): out[name(x.args[0])] = 'heap'
            if isinstance(f, ast.Attribute) and name(f.value): does.setdefault(name(f.value), set()).add(f.attr if f.attr != 'pop' or not x.args else 'pop at')
        pairs = [(t, x.value) for t in x.targets] if isinstance(x, ast.Assign) else []
        pairs += [(a, b) for t, v in pairs if isinstance(t, ast.Tuple) and isinstance(v, ast.Tuple) for a, b in zip(t.elts, v.elts)]
        for t, v in pairs:
            if isinstance(v, ast.Call) and getattr(v.func, 'id', getattr(v.func, 'attr', None)) == 'deque' and name(t): out.setdefault(name(t), 'deque')
    for k, d in does.items():
        if out.get(k) == 'deque' and not d & {'pop', 'appendleft'}: out[k] = 'queue'
        elif k not in out and 'pop' in d and 'append' in d and 'pop at' not in d: out[k] = 'stack'
    return out
def look(frame):
    v, raw, t = {}, {}, {}
    def add(k, x):
        v[k] = say(x)[:220]
        if (p := parts(x)) is not None: t[k] = p
    for k, x in frame.f_locals.items():
        if k[0] in '_.' or callable(x) or isinstance(x, type(sys)): continue
        if k == 'self':
            for a, b in vars(x).items():
                if not callable(b): add(f'self.{a}', b)
            continue
        add(k, x)
        if isinstance(x, (bool, int)): raw[k] = x
    return {'v': v, 't': t, 'raw': raw}

def ask(code, steps):
    """A few questions on the way: what will this variable be, and is this condition true?"""
    find = {x.lineno - 1: x for x in ast.walk(ast.parse(code)) if isinstance(x, (ast.Assign, ast.AugAssign, ast.If, ast.While))}; seen, all_ = collections.Counter(), []
    for i, (a, b) in enumerate(zip(steps, steps[1:])):
        x = find.get(a['l'])
        if x is None or 'r' in a or a['f'] != b['f'] or b['l'] == a['l'] and 'r' not in b: continue
        if isinstance(x, (ast.If, ast.While)):
            if x.body[0].lineno - 1 == a['l'] or x.lineno == 1: continue
            q = {'c': int(x.body[0].lineno - 1 <= b['l'] <= x.body[-1].end_lineno - 1)}
        else:
            if isinstance(x.value, ast.Constant) and isinstance(x, ast.Assign): continue
            t = [x.target] if isinstance(x, ast.AugAssign) else x.targets[0].elts if len(x.targets) == 1 and isinstance(x.targets[0], ast.Tuple) else x.targets; t = [y.id for y in t if isinstance(y, ast.Name) and y.id in b['raw'] and abs(b['raw'][y.id]) < 10**6]
            if not t or isinstance(x, ast.Assign) and isinstance(x.value, ast.Tuple) and all(isinstance(y, ast.Constant) for y in x.value.elts): continue
            k = next((y for y in reversed(t) if a['raw'].get(y) != b['raw'][y]), t[-1]); new, old = b['raw'][k], a['raw'].get(k)
            if isinstance(new, bool): o = [True, False]
            else: o = sorted([new] + [y for y in dict.fromkeys(([old] if type(old) is int else []) + [new + 1, new - 1 if new else 2]) if y != new][:2])
            q = {'v': k, 'a': repr(new), 'o': [repr(y) for y in o]}
        seen[a['l']] += 1; all_.append((seen[a['l']], i, q))
    for _, i, q in sorted(all_, key=lambda x: x[:2])[:6]: steps[i]['q'] = q

SEEDS = range(12)
def attempt(d):
    try: args = allowed(d['n'], d['names'], d['fields'])
    except No as e: return {'no': str(e)}
    for seed in SEEDS if d['n'] == 215 else [1]:
        want = play(d['n'], d['name'], d['good'], args, 30000, seed)
        if isinstance(want, dict): return {'no': 'This input is too big. A small one can show the bug, too.' if want['error'] == 'slow' else 'This input isn’t allowed in this problem.'}
        got = play(d['n'], d['name'], d['bad'], args, 200000, seed)
        if not right(d['n'], read(args), got, want): return {'args': args, 'want': want, 'got': got, 'seed': seed, 'hit': 1}
    return {'args': args, 'want': want, 'got': got}
def watch(d):
    steps = []; got, frames = play(d['n'], d['name'], d['bad'], d['args'], 200000, d.get('seed', 1), steps); more = len(steps) > 300; del steps[300:]; ask(d['bad'], steps)
    end = {}
    for i, a in statements(d['bad']).items(): end[a - 1] = max(end.get(a - 1, 0), i - 1)
    for s in steps:
        del s['raw']
        if end.get(s['l'], 0) > s['l']: s['e'] = end[s['l']]  # it goes over more than one line
    return {'got': got, 'frames': [f and [f[0], f[1], f[2]] for f in frames[:max((s['f'] for s in steps), default=-1) + 1]], 'steps': steps, 'more': more, 'kinds': kinds(d['bad'])}
def hunt_json(job, d): return json.dumps({'attempt': attempt, 'watch': watch}[job](json.loads(d)))
