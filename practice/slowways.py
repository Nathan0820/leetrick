"""Makes topics/*/slow.json, the code and the animation of each slow way: python3 practice/slowways.py [chapter ...] [-v]

topics/*/slow.txt has the code, and what to say and draw at the marked lines. The steps come from really running the code,
so the picture always shows what the code does. Each slow way must also pass the tests of cases.json.

## number [wrong | some | endless]   wrong: it fails, and that's the point. some: it only works for some inputs. endless: it never stops.
code, with ¤tag at the end of a line that makes a step (¤tag! for the line that does most of the work)
---
= kind name | show | note | old            a data structure to draw, like in shapes.txt
case: another input than the lesson's        fig: a text above the picture, instead of the call
@ view && view                               the picture of every step, in Python
[!]tag [?condition?] Headline | note [@@ view]   the first line that fits counts. ! is never skipped. A headline of - means no step.
end[+] [?condition?] Headline | note [@@ view]   the last step. + turns the colors of the last pair green."""
import hashlib, json, math, os, random, re, signal, subprocess, sys
from collections import Counter
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.setrecursionlimit(3000)
import judge, steps as S
ROOT = os.path.dirname(HERE); FIRST, LAST, MOST = 12, 2, 22
CASES = json.load(open(os.path.join(HERE, 'cases.json')))

# ---------- what the texts and pictures may use ----------
class Nothing:
    """A variable that isn't there yet. It swallows everything, and the pictures leave it out."""
    def same(self, *_, **__): return self
    def no(self, *_): return False
    __add__ = __radd__ = __sub__ = __rsub__ = __mul__ = __rmul__ = __truediv__ = __rtruediv__ = __getitem__ = __getattr__ = __call__ = __neg__ = __mod__ = __floordiv__ = same
    __lt__ = __gt__ = __le__ = __ge__ = __bool__ = __contains__ = no
    __hash__ = object.__hash__
    def __eq__(self, x): return x is None or x is self
    def __iter__(self): return iter(())
    def __len__(self): return 0
    def __index__(self): return -99
    def __str__(self): return 'None'
    __repr__ = __format__ = lambda self, *_: 'None'
NOTHING = Nothing()
def plain(x):
    if x is NOTHING: return None
    if isinstance(x, float) and math.isinf(x): return '∞' if x > 0 else '−∞'
    if isinstance(x, float): return int(x) if x == int(x) else round(x, 2)
    if isinstance(x, dict): return {str(k): plain(v) for k, v in x.items() if v is not None}
    if isinstance(x, (list, tuple, range, set)): return [plain(y) for y in x]
    if x is None or isinstance(x, (bool, int, str)): return x
    raise TypeError(f'not for a picture: {x!r}')
def options(k, index=lambda x: x):
    real = index; index = lambda x: None if x is NOTHING else real(x)
    out, colors = {}, {}
    for a, v in k.items():
        if v is None or v is NOTHING: continue
        if a in ('now', 'a', 'nb', 'hit', 'bad', 'dim', 'ghost', 'none'): colors[a] = [index(x) for x in (v if isinstance(v, (list, range, set, frozenset)) else [v]) if x is not None]
        else: out[a] = v
    for a, v in colors.items(): colors[a] = sorted((x for x in v if x is not None), key=repr)
    return {**out, 'is': colors}
def row(arr, **k): return ['row', [*arr], options(k)]
def hills(arr, **k): return ['hills', [*arr], options(k)]
def grid(m, **k): return ['grid', [[*r] for r in m], options(k)]
def chips(label, items, **k): return ['chips', label, [*items], options(k)]
def facts(d=None, **k): return ['facts', {a: v for a, v in {**(d or {}), **k}.items() if v is not None and v is not NOTHING}]
def nodes(h, stop=None):
    out = []
    while h and h not in out and len(out) < 12:
        out.append(h)
        if h is stop: break
        h = h.next
    return out
def vals(h, stop=None): return [x.val for x in nodes(h, stop)]
def chain(h, **k):
    N = h if isinstance(h, list) else nodes(h); at = {id(x): i for i, x in enumerate(N)}
    if 'ptr' in k: k['ptr'] = {a: at.get(id(x)) for a, x in k['ptr'].items()}
    return ['chain', [x.val for x in N], options(k, lambda x: at.get(id(x)))]
def under(n): return [n, *under(n.left), *under(n.right)] if n else []
def level(root):
    out, line = [], [root] if root else []
    while line: n = line.pop(0); out.append(n); line += [x for x in (n.left, n.right) if x]
    return out
def tree(root, sub=None, **k):
    at = {id(x): i for i, x in enumerate(level(root))}
    if sub is not None: k['sub'] = {str(at[i if isinstance(i, int) else id(i)]): v for i, v in sub.items() if (i if isinstance(i, int) else id(i)) in at}
    return ['tree', judge.from_tree(root), options(k, lambda x: at.get(id(x)))]
def net(at, edges, line=None, **k):
    if k.get('dir') is None: k.pop('dir', None)
    return ['net', {str(a): p for a, p in at.items()}, [list(e) for e in edges], {**options(k, str), 'lines': {a: [*v] for a, v in (line or {}).items()}}]
def spans(items, lo, hi, label=None, **k):
    c = options(k)['is']; return ['spans', [[s, e, next((n for n in c if i in c[n]), '')] for i, (s, e) in enumerate(items)], lo, hi, {'label': label}]
def L(x): x = [str(y) for y in x]; return ' and '.join([', '.join(x[:-1]), x[-1]]) if len(x) > 1 else ''.join(x)
def P(n, word, more=None): return f'{n:,} {word if n == 1 else more or word + "s"}'
def added(x): return f"{' + '.join(map(str, x))} = **{sum(x)}**" if len(x) > 1 else f'Only the **{sum(x)}**' if x else 'Nothing at all, so **0**'
def T(x): return re.sub(r'(?<![\w.])-(?=\d)', '−', json.dumps(plain(x), ensure_ascii=False).replace('null', 'None').replace('true', 'True').replace('false', 'False'))
HELP = {f.__name__: f for f in (row, hills, grid, chips, facts, nodes, vals, chain, under, level, tree, net, spans, L, P, T, plain, added)}; HELP['draw_grid'] = grid  # for code with a variable that's called grid

class Look:  # the variables of a frame, as attributes. What isn't there yet is None.
    def __init__(self, get): self.get = get
    def __getattr__(self, k): return (self.get() or {}).get(k, NOTHING)
    def __bool__(self): return self.get() is not None
class Stop(Exception): pass

def names(c): return {*c.co_names, *(x for k in c.co_consts if hasattr(k, 'co_names') for x in names(k))}
class Talk:
    def __init__(self, text, where):
        self.where = where
        try: self.c = compile(text.strip(), '<text>', 'eval')
        except SyntaxError as e: raise ValueError(f'{where}: {text}: {e}')
        self.names = names(self.c)
    def __call__(self, env):
        g = {**env, '__builtins__': __builtins__}; b = __builtins__ if isinstance(__builtins__, dict) else vars(__builtins__)
        for n in self.names:
            if n not in g and n not in b: g[n] = NOTHING
        try: return eval(self.c, g)
        except Exception as e: raise ValueError(f'{self.where}: {type(e).__name__}: {e}')

LINE = re.compile(r'^(!?)(\w+)(\+?)(?: \?(.+?)\?)? (?:(-)|(.+?) \| (.+?)(?: @@ (.+))?)$')
def parse(text, slug):
    for part in re.split(r'^## ', text, flags=re.M)[1:]:
        top, body = part.split('\n', 1); num, *flags = top.split(); code, spec = body.rstrip().split('\n---\n'); B = {'n': int(num), 'flags': flags, 'slug': slug, 'rules': [], 'code': [], 'tags': {}, 'key': None}
        if set(flags) - {'wrong', 'some', 'endless'}: raise ValueError(f'{num}: {flags}')
        for i, l in enumerate(code.split('\n')):
            a, _, t = l.partition('¤')
            if t.endswith('!'): t = t[:-1]; B['key'] = i
            B['code'].append([a.rstrip(), t]);
            if t: B['tags'][i + 1] = t
        views = lambda t: [Talk(v, f'{num} view') for v in t.split(' && ')]
        for l in spec.split('\n'):
            if l.startswith(('case: ', 'fig: ')): k, v = l.split(': ', 1); B[k] = v; continue
            if l.startswith('= '): what, show, note, old = [x.strip() for x in l[2:].split(' |')]; B.setdefault('watch', []).append((*what.split(), show, note, old)); continue
            if l.startswith('@ '): B['view'] = views(l[2:]); continue
            m = LINE.match(l)
            if not m: raise ValueError(f'{num}: what is this? {l}')
            f = lambda t: Talk(f"f'''{t}'''", f'{num} {m[2]}')
            B['rules'].append({'keep': bool(m[1]), 'tag': m[2], 'green': bool(m[3]), 'if': m[4] and Talk(m[4], f'{num} {m[2]} if'), 'skip': bool(m[5]), 'head': m[6] and f(m[6]), 'note': m[7] and f(m[7]), 'view': m[8] and views(m[8]), 'used': 0})
        have = {r['tag'] for r in B['rules']}
        if have != {*B['tags'].values(), 'end'}: raise ValueError(f'{num}: tags {have ^ {*B["tags"].values(), "end"}}')
        yield B

def record(B, name, args):
    """Runs the code, and writes down every marked line."""
    N = Counter(); frames = []; asked = {}; visits = {}; steps = []; valued = {}; at = {}; op = ['']; pics, ran, watch, wait = [], [], B.get('watch', ()), []; last = [None]; code = '\n'.join(a for a, _ in B['code'])
    def look(fr): return Look(lambda: dict(fr.f_locals) if fr else None)
    def by(fname): return look(next((f for f in reversed(frames) if f.f_code.co_name == fname), None))
    def asks(f, label=None, most=9):  # the questions so far. It leaves out f( and ), and the last one is always there.
        A = asked.get(f, {}); now = next((f'{f}({text(x)})' for x in frames[::-1] if x.f_code.co_name == f), None); first = sorted(A, key=lambda k: (k != now, -A[k]))[:most]; A = [(k, v) for k, v in A.items() if k in first]
        return ['chips', label or f'How often you ask {f}(…)', [[k[len(f) + 1:-1] or '∅', f'{v}×'] for k, v in A], {'is': {'bad': [i for i, (_, v) in enumerate(A) if v > 1], 'now': [i for i, (k, v) in enumerate(A) if k == now and v == 1]}}]
    def again(f): return sum(v - 1 for v in asked.get(f, {}).values())
    def times(f, *args): return asked.get(f, {}).get(f'{f}({', '.join(T(a).strip(chr(34)) for a in args)})', 0)
    def open_calls(f): return [[x.f_locals[v] for v in x.f_code.co_varnames[:x.f_code.co_argcount]] for x in frames if x.f_code.co_name == f]
    def deep(f): return sum(x.f_code.co_name == f for x in frames)
    def env(fr, **more): return {**HELP, **judge.start(), **HELP, 'N': Look(lambda: {**{t: 0 for t in B['tags'].values()}, **N}), 'top': look(frames[0] if frames else fr), 'by': by, 'asks': asks, 'again': again, 'deep': deep, 'times': times, 'open_calls': open_calls, 'asked_all': lambda f: [*asked.get(f, {}).values()], 'val_of': lambda i: valued.get(i), 'visits': lambda t: visits.get(t, {}), 'op': op[0], **dict(fr.f_locals), **more}
    def say(tag, fr, **more):
        E = env(fr, **more)
        for r in B['rules']:
            if r['tag'] != tag or r['if'] and not r['if'](E): continue
            r['used'] = 1
            if r['skip']: return None
            view = [json.loads(json.dumps(plain(v(E)), ensure_ascii=False)) for v in r['view'] or B['view']]
            if r['green']:
                for v in view:
                    if isinstance(v[-1], dict) and 'is' in v[-1]: c = v[-1]['is']; green = [*c.pop('hit', []), *c.pop('now', []), *c.pop('a', [])]; v[-1]['is'] = {'hit': green, **c}
            return {'tag': tag, 'keep': r['keep'], 'head': r['head'](E), 'note': r['note'](E).strip(), 'view': view}
        raise ValueError(f"{B['n']}: no text for {tag}")
    met = {}; turn = any(re.search(r'\.(next|left|right|random|child|prev)\b[^=\n]*=(?!=)', a) for a, _ in B['code'])  # does it move arrows?
    def text(fr):
        def one(x):
            try: return T(x).strip('"')
            except TypeError: return '…'
        c = fr.f_code; return ', '.join(one(fr.f_locals[v]) for v in c.co_varnames[:c.co_argcount] if v != 'self' and isinstance(fr.f_locals[v], (int, float, str, bool, list, tuple)))
    def note(s, fr): s['vars'] = S.known(fr); s['arrows'] = S.links(fr, met) if turn else {}; s['f'] = id(fr); s['fn'] = fr.f_code.co_name; s.setdefault('line', B['code'][fr.f_lineno - 1][0]); s['pic'] = len(pics) - 1; return s
    def trace(fr, event, arg):
        if fr.f_code.co_filename != 'your code' or fr.f_code.co_name[0] == '<': return None  # not the small loops inside of a line
        if watch and event in ('line', 'return'): pics.append(S.inside(fr, watch, pics[-1] if pics else [None] * len(watch))); ran.append(B['code'][fr.f_lineno - 1][0])
        if wait and (event != 'line' or fr is not wait[0][1] or fr.f_lineno in B['tags'] or fr.f_lineno <= wait[0][2]): note(*wait.pop()[:2])  # the variables of a step: after its line, and after the lines without a tag that follow
        if event == 'call':
            if not frames: op[0] = f'{fr.f_code.co_name}({text(fr)})'
            frames.append(fr); at.pop(id(fr), None); f = fr.f_code.co_name; a = asked.setdefault(f, {})
            if len(a) < 5000: k = f'{f}({text(fr)})'; a[k] = a.get(k, 0) + 1
        elif event == 'line' and at.get(id(fr)) == fr.f_lineno: pass  # a small loop inside of a line, like [x for x in nums]
        elif event == 'line' and at.update({id(fr): fr.f_lineno}) is None and fr.f_lineno in B['tags']:
            t = B['tags'][fr.f_lineno]; N[t] += 1; node = fr.f_locals.get('node'); valued[id(node)] = getattr(node, 'val', None); v = visits.setdefault(t, {}); v[id(node)] = v.get(id(node), 0) + 1
            if len(steps) < 30000 and (s := say(t, fr)): s['line'] = B['code'][fr.f_lineno - 1][0]; steps.append(s); wait.append((s, fr, fr.f_lineno))
            if 'endless' in B['flags'] and len(steps) == 13: note(*wait.pop()[:2]); last[0] = note(say('end', fr, r=None), fr); raise Stop
        elif event == 'return':
            if len(frames) == 1 and arg is not None or len(frames) == 1 and fr.f_code.co_name != '__init__': last[0] = {**note(say('end', fr, r=arg), fr), 'r': S.still(arg)}
            frames.pop()
        return trace
    g = judge.prepare(code, B['n']); random.seed(1); sys.settrace(trace)
    try: got = judge.plain(judge.call(B['n'], name, g, judge.read(args)))
    except Stop: got = 'RecursionError'
    finally: sys.settrace(None)
    total = len(steps); keep = {*range(min(FIRST, total)), *range(max(0, total - LAST), total)}
    if total <= MOST: keep = {*range(total)}
    else: keep |= {*[i for i, s in enumerate(steps) if s['keep']][-5:]}
    out, i = [], 0
    while i < total:
        if i in keep: out.append(steps[i]); i += 1; continue
        j = i
        while j not in keep: j += 1
        if j - i > 1: s = steps[j - 1]; out.append({**s, 'head': 'And so on …', 'note': f'**{j - i:,} steps later:** {s["note"]}', 'fold': j - i})
        else: out.append(steps[i])
        i = j
    out.append({**last[0], 'tag': ''}); before = {}; arrows = {}
    for s in out:  # what changed since the step before
        old = before.get(s['f']) or before.get(s['fn']); first = old is None; old = dict(old or {}); params = set(re.findall(r'\w+', next((a for a, _ in B['code'] if re.match(rf'\s*def {s["fn"]}\(', a)), ''))) if first else set(); L = []
        for name, v in s['vars'].items():
            if name[:5] == 'self.' and name in before: old[name] = before[name]
            if name in {w[1] for w in watch} | params: continue
            x = S.turns(name, old.get(name), v); x = x[:3] + [[name, '…', len(x) - 3]] if len(x) > 4 else x; L += [(0 if re.search(rf'\b{re.escape(name)}\b', s['line']) else 1, y) for y in x]
        L += [(-1, y) for y in S.moved(arrows, s['arrows'])[:4]]; arrows = s['arrows']
        s['said'] = [y for _, y in sorted(L, key=lambda x: x[0])][:4]; before.update({s['f']: s['vars'], s['fn']: s['vars'], **{a: b for a, b in s['vars'].items() if a[:5] == 'self.'}})
        if isinstance(s.get('r'), str) and len(s['r']) < 26: s['said'] = s['said'][:3] + [[s['fn'], '↩', s['r']]]
    B['list'] = [{'kind': w[0], 'name': w[1], **({'note': w[3]} if w[3] else {}), **({'for': w[4]} if w[4] else {}), 'steps': S.shape(w[0], [p[i] for p in pics], [s['pic'] for s in out], ran)} for i, w in enumerate(watch)]
    return got, out, total, dict(N)

class TooSlow(Exception): pass
def ring(*_): raise TooSlow
def test(B, name, want):
    """Runs all the test cases, without recording."""
    bad, slow = [], 0; g = judge.prepare('\n'.join(a for a, _ in B['code']), B['n'])
    for args, right in want:
        signal.signal(signal.SIGALRM, ring); signal.setitimer(signal.ITIMER_REAL, 2)
        try: got = judge.plain(judge.call(B['n'], name, g, judge.read(args)))
        except TooSlow: slow += 1; continue
        except Exception as e: got = f'{type(e).__name__}: {e}'
        finally: signal.setitimer(signal.ITIMER_REAL, 0)
        if not judge.right(B['n'], judge.read(args), got, right): bad.append((args, got, right))
    return bad, slow

def make(job):
    B, sol, cases = job; n = B['n']; name = CASES[str(n)]['name']; wrong = []
    try:
        case = B.get('case', cases[0][0]); want = judge.plain(judge.call(n, name, judge.prepare(sol, n), judge.read(case)))
        got, steps, total, N = record(B, name, case); ok = judge.right(n, judge.read(case), got, want); bad, slow = test(B, name, cases) if 'endless' not in B['flags'] else ([1], 0)
    except Exception as e: return n, None, [f'{n}: {type(e).__name__}: {e}'], 0
    broken = {'wrong', 'endless'} & {*B['flags']}
    if ok == bool(broken): wrong.append(f'{n}: got {got}, and the solution says {want}')
    if bool(bad) != bool(B['flags']): wrong.append(f'{n}: {bad[:1] or "nothing fails"}')
    if len(cases) - slow < 3: wrong.append(f'{n}: only {len(cases) - slow} tests in time')
    for r in B['rules']:
        if not r['used']: wrong.append(f"{n}: never used: {r['tag']} {r['if'] and r['if'].names or ''}")
    if len(steps) < 3: wrong.append(f'{n}: only {len(steps)} steps')
    for s in steps:
        for t in (s['head'], s['note']):
            if re.search(r'\bNone\b(?! of)|\binf\b|<\w+\.|  |\bnan\b', t): wrong.append(f'{n}: {t}')
        if len(s['head']) > 34: wrong.append(f'{n}: long headline: {s["head"]}')
    call = B.get('fig') or (f'`{case}`' if n in judge.OPS else f'`{name}({case})`')
    return n, {'code': B['code'], 'key': B['key'], 'fig': call, 'steps': [[s['tag'], s['head'], s['note'], s['view']] for s in steps], 'said': [s['said'] for s in steps], **({'list': B['list']} if B['list'] else {}), 'answer': 'It never stops' if 'endless' in B['flags'] else got, 'total': total, **({'bad': 1} if broken else {})}, wrong, slow

if __name__ == '__main__':
    verbose = '-v' in sys.argv; only = [a for a in sys.argv[1:] if a[0] != '-' and not a.isdigit()]; nums = {int(a) for a in sys.argv[1:] if a.isdigit()}
    CODES = json.loads(subprocess.run(['node', os.path.join(ROOT, 'build.js'), '--codes'], capture_output=True, text=True, check=True).stdout); EX = json.load(open(os.path.join(HERE, 'exercises.json')))
    SOL = {(c['id'].split('/')[0], c['n']): (c['code'], EX[c['id']]['cases']) for c in CODES if c.get('nc')}; jobs, sums = [], {}
    for slug in sorted(os.listdir(os.path.join(ROOT, 'topics'))):
        f = os.path.join(ROOT, 'topics', slug, 'slow.txt')
        if only and slug not in only or not os.path.exists(f): continue
        text = open(f).read(); sums[slug] = hashlib.sha1(text.encode()).hexdigest()[:10]; jobs += [(B, *SOL[slug, B['n']]) for B in parse(text, slug) if not nums or B['n'] in nums]
    ready, wrong = {}, []
    # Compiled texts can't travel to another process, so each one is made there from the file again.
    def job(i): return make(jobs[i])
    import multiprocessing; multiprocessing.set_start_method('fork')
    with Pool() as pool:
        for i, (n, out, bad, slow) in zip(range(len(jobs)), pool.map(job, range(len(jobs)), chunksize=1)):
            wrong += bad; slug = jobs[i][0]['slug']; ready.setdefault(slug, {})[n] = out
            if verbose and out:
                print(f'\n#### {n} {out["fig"]}: {len(out["steps"])} steps of {out["total"]}, {slow} tests too slow')
                seen = set()  # each kind of sentence once
                for t, h, s, v in out['steps']:
                    k = t, h if '…' in h else re.sub(r'\d+', '', h), len(re.sub(r'\W|\d', '', s)) // 25
                    if k not in seen: print(f'  {t:6} {h}: {s}')
                    seen.add(k)
                print('  =', out['answer'])
    if wrong: print('\n'.join(wrong)); sys.exit(1)
    if not nums:
        for slug, all in ready.items():
            with open(os.path.join(ROOT, 'topics', slug, 'slow.json'), 'w') as f: f.write(f'{{"sum": "{sums[slug]}",\n' + ',\n'.join(f'"{n}": {json.dumps(x, ensure_ascii=False, separators=(",", ":"))}' for n, x in all.items()) + '}\n')
    print(sum(map(len, ready.values())), 'slow ways recorded')
