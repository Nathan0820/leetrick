"""Makes exercises.json for the code practice: python3 practice/exercises.py (after a change to a solution, code.txt or cases.json).

Everything in it comes from running the code: the expected results, what each wrong line gives, and which lines may swap places.
cases.json has the inputs: the first one is the lesson's example, and the others were compared with slow, simple solutions before."""
import ast, hashlib, itertools, json, os, random, re, signal, subprocess, sys
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.setrecursionlimit(3000)
import judge
CASES = json.load(open(os.path.join(HERE, 'cases.json')))
# build.js knows how to read the chapters: node build.js --codes prints the solutions.
CODES = json.loads(subprocess.run(['node', os.path.join(HERE, '..', 'build.js'), '--codes'], capture_output=True, text=True, check=True).stdout)
WRONG = {}
for line in open(os.path.join(HERE, 'code.txt')):
    if line[0] in '#\n': continue
    left, w = line.rstrip('\n').split(' | ', 1); m = re.match(r'(\d+)(?: @ (.*))?$', left); WRONG[int(m[1])] = m[2], [x.strip() for x in w.split(' ‖ ')]

class TooSlow(Exception): pass
def ring(*_): raise TooSlow()
signal.signal(signal.SIGALRM, ring)
def run(n, name, g, args, t=.5, seed=1):
    random.seed(seed); signal.setitimer(signal.ITIMER_REAL, t)
    try: return judge.plain(judge.call(n, name, g, judge.read(args)))
    except TooSlow: return {'error': 'slow'}
    except Exception as e:
        t = e.__traceback__
        while t.tb_next: t = t.tb_next
        said = isinstance(e, ValueError) and t.tb_frame.f_code.co_filename == judge.__file__  # judge.py found something, like a list with a loop
        return {'error': type(e).__name__, **({'text': str(e)} if said else {})}
    finally: signal.setitimer(signal.ITIMER_REAL, 0)
bare = lambda l: re.sub(r'''^((?:[^'"#]|'[^']*'|"[^"]*")*?)\s*#.*$''', r'\1', l).rstrip()

def pieces(code):
    """The code as pieces: [first line, last line, fixed, pieces of the same run that must come before]."""
    lines = code.split('\n'); tree = ast.parse(code); starts, runs = {}, []
    for node in ast.walk(tree):
        if isinstance(node, ast.stmt): starts[node.lineno - 1] = isinstance(node, (ast.FunctionDef, ast.ClassDef, ast.Import, ast.ImportFrom))
        for field in ('body', 'orelse'):
            now = []
            for s in getattr(node, field, None) if isinstance(getattr(node, field, None), list) else []:
                if isinstance(s, ast.stmt) and not isinstance(s, (ast.FunctionDef, ast.ClassDef)) and (not hasattr(s, 'body') or s.lineno == s.end_lineno): now.append(s)
                else: runs.append(now); now = []
            runs.append(now)
    for i, l in enumerate(lines):
        if re.match(r'\s*(else|try|finally):\s*(#.*)?$', l) or not l.strip() or re.match(r'\s*#', l): starts[i] = True
        elif re.match(r'\s*(elif|else|except)\b', l): starts.setdefault(i, False)
    at = sorted(starts); out = [[a, (at[k + 1] if k + 1 < len(at) else len(lines)) - 1, int(starts[a]), []] for k, a in enumerate(at)]
    return out, [[next(k for k, p in enumerate(out) if p[0] == s.lineno - 1) for s in r] for r in runs if len(r) > 1]

def make(item):
    n, name, code, key, cid = item; C = code.split('\n'); inputs = CASES[str(n)]['inputs']; g = judge.prepare(code, n)
    cases = [[a, run(n, name, g, a, 3)] for a in inputs]; at, wrong = WRONG[n]
    if at: key = next(i for i, l in enumerate(C) if bare(l).strip() == at)
    if any(isinstance(w, dict) for _, w in cases): raise ValueError(f'{n}: the solution itself fails')
    # 215 picks at random, so a mistake may need more than one try.
    fails = lambda g: next(((i, got) for seed in range(40 if n == 215 else 1) for i, (a, want) in enumerate(cases) for got in [run(n, name, g, a, seed=seed)] if not judge.right(n, judge.read(a), got, want)), None)
    line, space, shown = bare(C[key]).strip(), re.match(' *', C[key])[0], []
    if len(set(wrong)) != 3 or line in wrong: raise ValueError(f'code.txt, {n}: needs three different lines')
    for w in wrong:
        bad = fails(judge.prepare('\n'.join(C[:key] + [space + w] + C[key + 1:]), n))
        if not bad: raise ValueError(f'code.txt, {n}: this line works, too: {w}')
        shown.append([w, *bad])
    parts, runs = pieces(code)
    for r in runs:
        ok = {(*range(len(r)),)}; text = lambda p: '\n'.join(C[parts[p][0]:parts[p][1] + 1])
        if len(r) <= 6:
            for o in itertools.permutations(range(len(r))):
                new = [text(k) for k in range(len(parts))]
                for slot, k in zip(r, o): new[slot] = text(r[k])
                try: works = o in ok or not fails(judge.prepare('\n'.join(new), n))
                except Exception: works = False
                if works: ok.add(o)
        need = {b: [a for a in range(len(r)) if a != b and all(o.index(a) < o.index(b) for o in ok)] for b in range(len(r))}
        # Every order that fits these rules must work. If not, only the order of the lesson counts.
        fits = {o for o in itertools.permutations(range(len(r))) if all(o.index(a) < o.index(b) for b in need for a in need[b])} if len(r) <= 6 else ok
        for b in range(len(r)): parts[r[b]][3] = [r[a] for a in (need[b] if fits == ok else range(b))]; parts[r[b]].append(r)
    return cid, {'n': n, 'name': name, 'sum': hashlib.sha1(code.encode()).hexdigest()[:10], 'key': key, 'wrong': shown, 'parts': [p[:4] + ([p[4][0], p[4][-1]] if len(p) > 4 else []) for p in parts], 'cases': cases}

if __name__ == '__main__':
    items = [(c['n'], CASES[str(c['n'])]['name'], c['code'], c['key'], c['id']) for c in CODES if c.get('nc')]
    with Pool() as pool: out = dict(pool.imap(make, items))
    with open(os.path.join(HERE, 'exercises.json'), 'w') as f: f.write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in out.items()) + '\n}\n')
    print(len(out), 'problems,', sum(len(v['cases']) for v in out.values()), 'cases,', sum(len(v['wrong']) for v in out.values()), 'wrong lines, all of them fail;', sum(1 for v in out.values() for p in v['parts'] if len(p) > 4 and len(p[3]) < v['parts'].index(p) - p[4]), 'lines may move')
