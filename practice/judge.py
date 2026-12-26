# Runs a solution on test cases. The practice page uses it in the browser, and exercises.py uses it to make the exercises.
import ast, copy, functools, json, math, re
import bisect, collections, heapq, itertools, operator, random, string
from collections import deque

class ListNode:
    def __init__(self, val=0, next=None): self.val, self.next = val, next
class TreeNode:
    def __init__(self, val=0, left=None, right=None): self.val, self.left, self.right = val, left, right
class Node:  # for "copy the list", the LRU cache and "clone the graph"
    def __init__(self, val=0, next=None, random=None): self.val, self.next, self.random, self.neighbors = val, next, random, []

class Pair(Node):  # the node of the LRU cache
    def __init__(self, key=0, val=0): super().__init__(val); self.key, self.prev = key, None

BASE = {}
def start():
    if BASE: return dict(BASE)
    g = {'__name__': 'solution', 'ListNode': ListNode, 'TreeNode': TreeNode, 'Node': Node, 'inf': math.inf}
    for m in (collections, itertools, functools, bisect, heapq, math):
        for k in dir(m):
            if k[0] != '_' and k not in ('pow', 'count'): g[k] = getattr(m, k)
    import typing
    for k in ('List', 'Optional', 'Dict', 'Set', 'Tuple'): g[k] = getattr(typing, k)
    g.update(collections=collections, itertools=itertools, functools=functools, bisect=bisect.bisect_right, heapq=heapq, math=math, random=random, re=re, string=string, operator=operator)
    BASE.update(g); return g

def to_list(a):
    first = last = ListNode()
    for x in a: last.next = ListNode(x); last = last.next
    return first.next
def from_list(n, most=2000):
    out = []
    while n:
        out.append(n.val); n = n.next
        if len(out) > most: raise ValueError('the list never ends: there is a loop in it')
    return out
def to_tree(a):
    if not a or a[0] is None: return None
    root = TreeNode(a[0]); line = deque([root]); i = 1
    while line and i < len(a):
        n = line.popleft()
        for side in ('left', 'right'):
            if i < len(a) and a[i] is not None: m = TreeNode(a[i]); setattr(n, side, m); line.append(m)
            i += 1
    return root
def from_tree(root):
    out, line = [], deque([root])
    while line:
        n = line.popleft()
        if n: out.append(n.val); line += [n.left, n.right]
        else: out.append(None)
        if len(out) > 5000: raise ValueError('the tree never ends')
    while out and out[-1] is None: out.pop()
    return out

TREE = {226: 't', 104: 1, 543: 1, 110: 1, 100: 2, 572: 2, 102: 1, 199: 1, 1448: 1, 98: 1, 230: 1, 124: 1}
LIST = {206: 'l', 143: 'same', 19: 'l', 21: 'l2', 2: 'l2', 25: 'l', 23: 'many'}
IN_PLACE = {286, 130, 48, 73}
OPS = {155: ('MinStack', 0, {}), 981: ('TimeMap', 0, {}), 146: ('LRUCache', 1, {}), 703: ('KthLargest', 2, {}), 295: ('MedianFinder', 0, {'add': 'addNum', 'median': 'findMedian'}),
    355: ('Twitter', 0, {'post': 'postTweet', 'feed': 'getNewsFeed'}), 208: ('Trie', 0, {}), 211: ('WordDictionary', 0, {'add': 'addWord'}), 2013: ('DetectSquares', 0, {})}

def call(n, name, g, a):
    if n in OPS:
        cls, k, names = OPS[n]; box = need(g, cls)(*a[:k]); out = []
        for line in a[k:]:
            word, *rest = line.split(' '); f = getattr(box, names.get(word, word))
            rest = [int(x) if re.fullmatch(r'-?\d+', x) else x for x in rest]
            r = f(rest) if n == 2013 and len(rest) == 2 and wants_one(f) else f(*rest)
            if r is not None: out.append(r)
        return out
    if n == 271: return need(g, 'decode')(need(g, 'encode')(a[0]))
    if n == 297: return from_tree(need(g, 'deserialize')(need(g, 'serialize')(to_tree(a[0]))))
    f = need(g, name)
    if n == 138:
        N = [Node(v) for v, _ in a[0]]
        for i, (_, r) in enumerate(a[0]): N[i].next = N[i + 1] if i + 1 < len(N) else None; N[i].random = None if r is None else N[r]
        h, O = f(N[0] if N else None), []
        while h:
            if any(h is x for x in N): raise ValueError('an old node is still in the copy')
            O.append(h); h = h.next
            if len(O) > 99: raise ValueError('the list never ends')
        def at(x):
            for i, y in enumerate(O):
                if x is y: return i
            raise ValueError('a random arrow points to a node outside of the copy')
        return [[x.val, None if x.random is None else at(x.random)] for x in O]
    if n == 141:
        A, k = a; h = to_list(A); t = h; L = []
        while t: L.append(t); t = t.next
        if k is not None: L[-1].next = L[k]
        return f(h)
    if n == 235:
        r = to_tree(a[0])
        def find(x, v): return x if x.val == v else find(x.left if v < x.val else x.right, v)
        x = f(r, find(r, a[1]), find(r, a[2])); return x.val if x else None
    if n == 105: return from_tree(f(*a))
    if n == 133:
        N = [Node(i + 1) for i in range(len(a[0]))]
        for i, x in enumerate(a[0]): N[i].neighbors = [N[y - 1] for y in x]
        O, todo = {}, [f(N[0])]
        while todo:
            x = todo.pop()
            if x.val in O: continue
            if any(x is y for y in N): raise ValueError('an old node is still in the copy')
            O[x.val] = [y.val for y in x.neighbors]; todo += x.neighbors
        return [O[k] for k in sorted(O)]
    if n in IN_PLACE: r = f(*a); return a[0] if r is None else r
    if n in TREE:
        k = TREE[n]; m = 2 if k == 2 else 1; r = f(*[to_tree(x) for x in a[:m]], *a[m:]); return from_tree(r) if k == 't' else r
    if n in LIST:
        k = LIST[n]
        if k == 'many': return from_list(f([to_list(x) for x in a[0]]))
        m = 2 if k == 'l2' else 1; L = [to_list(x) for x in a[:m]]; r = f(*L, *a[m:]); return from_list(L[0] if k == 'same' else r)
    return f(*a)

def wants_one(f):
    try: return f.__code__.co_argcount == 2
    except AttributeError: return False
def need(g, name):
    if name in g: return g[name]
    if 'Solution' in g and hasattr(g['Solution'], name): return getattr(g['Solution'](), name)  # written as on LeetCode
    raise NameError(f'there is no “{name}” in your code')

# Some problems have more than one right answer, or don't care about the order.
def any_order(x): return sorted(x, key=repr)
def any_order_twice(x): return sorted((sorted(y, key=repr) for y in x), key=repr)
SAME = {1: any_order, 347: any_order, 46: any_order, 131: any_order, 17: any_order, 22: any_order, 51: any_order, 417: any_order, 212: any_order,
    49: any_order_twice, 15: any_order_twice, 78: any_order_twice, 90: any_order_twice, 39: any_order_twice, 40: any_order_twice, 973: any_order}
def plain(x):
    if isinstance(x, (set, frozenset)): return sorted((plain(y) for y in x), key=repr)
    if isinstance(x, (list, tuple, deque)): return [plain(y) for y in x]
    if x is None or isinstance(x, (bool, int, str)): return x
    if isinstance(x, float): return x if math.isfinite(x) else 'inf' if x > 0 else '-inf' if x < 0 else 'nan'
    return f'<{type(x).__name__}>'
def close(a, b):
    if isinstance(a, bool) or isinstance(b, bool): return a is b or (a == b and type(a) is type(b))
    if isinstance(a, (int, float)) and isinstance(b, (int, float)): return abs(a - b) <= 1e-6 * max(1, abs(a), abs(b))
    if isinstance(a, list) and isinstance(b, list): return len(a) == len(b) and all(map(close, a, b))
    return a == b
def right(n, a, got, want):
    try:
        if n == 5: return isinstance(got, str) and len(got) == len(want) and got == got[::-1] and got in a[0]
        if n == 76: return isinstance(got, str) and len(got) == len(want) and got in a[0] and not collections.Counter(a[1] if want else '') - collections.Counter(got)
        if n == 210: return got == want == [] or (want != [] and sorted(got) == list(range(a[0])) and all(got.index(b) < got.index(x) for x, b in a[1]))
        if n == 269:
            if not want or not got: return got == want
            at = {c: i for i, c in enumerate(got)}
            return sorted(got) == sorted(want) and all([at[c] for c in x] <= [at[c] for c in y] for x, y in zip(a[0], a[0][1:]))
        f = SAME.get(n, lambda x: x); return close(f(got), f(want))
    except Exception: return False

def read(args): return eval('[' + args + ']', {'inf': math.inf, 'null': None, 'true': True, 'false': False})
def prepare(code, n=0):
    g = start()
    if n == 146: g['Node'] = Pair
    exec(compile(code, 'your code', 'exec'), g); return g
def say_error(e, code):
    line = getattr(e, 'lineno', None) if isinstance(e, SyntaxError) else None
    if line is None:
        t = e.__traceback__
        while t:
            if t.tb_frame.f_code.co_filename == 'your code': line = t.tb_lineno
            t = t.tb_next
    text = e.msg if isinstance(e, SyntaxError) else str(e)
    if isinstance(e, KeyError): text = f'there is no key {text}'
    if isinstance(e, RecursionError): text = 'it calls itself again and again, and never stops'
    return {'error': type(e).__name__, 'text': text[:200], 'line': line}
# One case: {'ok': True}, or what came out instead.
def one(n, name, code, args, want):
    try: got = plain(call(n, name, prepare(code, n), read(args)))
    except Exception as e: return {'ok': False, **say_error(e, code)}
    return {'ok': right(n, read(args), got, want), 'got': got}
