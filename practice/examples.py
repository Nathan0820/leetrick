"""Makes examples.json: input, output and explanation for every question.

python3 practice/examples.py (after a change to an example, a solution or examples.txt)
python3 practice/examples.py two-pointers/glue graphs/lc-200 (only shows these)

The input and the output come from really running the code on the example of its animation (calls.txt). The explanations are written by hand, in examples.txt."""
import ast, json, os, re, subprocess, sys
from multiprocessing import Pool
import steps
from steps import HERE, ROOT, judge

def show(v):
    """A value as LeetCode writes it."""
    v = steps.norm(v)
    if isinstance(v, list): return '[' + ', '.join(map(show, v)) + ']'
    if v is None: return 'null'
    if isinstance(v, bool): return str(v).lower()
    if v == float('inf'): return '∞'
    if isinstance(v, float): return '%g' % round(v, 5)
    if isinstance(v, dict): return '{' + ', '.join(f'{show(k)}: {show(x)}' for k, x in v.items()) + '}'
    return json.dumps(v, ensure_ascii=False) if isinstance(v, str) else str(v)
def value(n):
    """The value of a piece of a call: a normal value, or a list or tree made from one."""
    if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in ('L', 'T') and len(n.args) == 1: return value(n.args[0])
    return eval(compile(ast.Expression(n), 'x', 'eval'), {'__builtins__': {}})
def names(d, f, method=None):
    """The names of what a function or a class takes."""
    tree = ast.parse('\n'.join(l[0] for l in d['code']))
    for n in tree.body:
        if isinstance(n, ast.ClassDef) and n.name == f: n = next((m for m in n.body if getattr(m, 'name', '') == '__init__'), None); return [a.arg for a in n.args.args[1:]] if n else []
        if isinstance(n, ast.FunctionDef) and n.name == f: return [a.arg for a in n.args.args]
def pairs(who, vals): return [[k, show(v)] for k, v in zip(who, vals, strict=True)]
def look(d, call):
    """[input, output or None (then it's what the code returns)]. Raises an error if the call is a special one."""
    if not call:  # a NeetCode page: name(…) as on LeetCode
        f, a = re.match(r'(\w+)\((.*)\)$', d['test'], re.S).groups(); return pairs(names(d, f), judge.read(a)), None
    n = ast.parse(call, mode='eval').body; f = n.func.id
    if f == 'after': return pairs(names(d, n.args[0].id)[:1], [value(n.args[1])]), None
    if f == 'do':
        o = n.args[0]; out = [f"{o.func.id}({', '.join(show(value(a)) for a in o.args)})"]
        for q in n.args[1:]: name, *a = value(q); out.append(f"{name}({', '.join(map(show, a))})")
        return [['', ', '.join(out)]], None
    return pairs(names(d, f), [value(a) for a in n.args]), None
def solve(job):
    d, call = job
    try: r = steps.run(d, call)[1]
    except BaseException as e: return d['id'], None, None, repr(e)
    try: i = look(d, call)[0]; bad = ''
    except Exception as e: i, bad = None, f'{call or d["test"]}: {e!r}'
    return d['id'], i, show(r), bad
def total(d, call): return steps.hashlib.sha1(json.dumps([[l[0] for l in d['code']], call or d['test']], ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()[:10]
def texts():
    """examples.txt: {page: {'why': …, 'in': …, 'out': …}}"""
    out, slug = {}, ''
    for line in open(os.path.join(HERE, 'examples.txt'), encoding='utf8').read().split('\n'):
        if line.startswith('## '): slug = line[3:]
        elif m := re.match(r'  (in|out): (.+)$', line): now[m[1]] = m[2]
        elif line and line[0] != '#':
            page, why = line.split(' | ', 1); id_ = f'{slug}/{page}'
            if id_ in out: raise SystemExit(f'examples.txt: {id_} is there twice')
            now = out[id_] = {'why': why.strip()}
    return out
def parts(text): return [[*p.split(' = ', 1)] if ' = ' in p and '(' not in p.split(' = ')[0] else ['', p] for p in text.split('; ')]
if __name__ == '__main__':
    if os.environ.get('PYTHONHASHSEED') != '0': os.execve(sys.executable, [sys.executable, *sys.argv], {**os.environ, 'PYTHONHASHSEED': '0'})
    P = json.loads(subprocess.run(['node', 'build.js', '--steps'], cwd=ROOT, capture_output=True, check=True).stdout); P = [d for d in P if d['kind'] != 'basics']
    how, T, only, bad, out = {k: v[0] for k, v in steps.calls().items()}, texts(), sys.argv[1:], [], {}
    if lost := set(T) - {d['id'] for d in P}: bad.append(f'examples.txt: no such page: {lost}')
    P = [d for d in P if not only or d['id'] in only]
    with Pool() as pool: R = pool.map(solve, [(d, how.get(d['id'], '')) for d in P], 4)
    for d, (id_, given, result, wrong) in zip(P, R):
        x = T.get(id_)
        if not x: bad.append(f'{id_}: no explanation'); continue
        if wrong and 'in' not in x: bad.append(f'{id_}: needs an "in:", because its call is a special one: {wrong}'); continue
        out[id_] = {'sum': total(d, how.get(id_, '')), 'in': parts(x['in']) if 'in' in x else given, 'out': x.get('out', result), 'why': x['why']}
        if only: print(f"\n{id_}\n  Input   {', '.join(' = '.join(filter(None, p)) for p in out[id_]['in'])}\n  Output  {out[id_]['out']}{'   (really: ' + result + ')' if 'out' in x else ''}\n  {x['why']}")
    print(*bad, sep='\n'); print(f'{len(out)} examples, {len(bad)} to fix')
    if bad and not only: sys.exit(1)
    if not only: json.dump(out, open(os.path.join(HERE, 'examples.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
