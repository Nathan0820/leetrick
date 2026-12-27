"""Makes bugs.json for the drill “Fix the bug”: python3 practice/bugs.py (after a change to a solution, tests.txt or bugs.txt).

Most bugs come from tests.json. For each problem, the code with the wrong line must fail, and with the right line, it must pass all the tests."""
import json, os, re, sys
from multiprocessing import Pool
import exercises as E

# hunt.py runs after judge.py, like in the browser.
H = {}
for f in ('judge.py', 'hunt.py'): exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f), encoding='utf8').read(), f, 'exec'), H)
NAMES = {141: ['head', 'pos'], 271: ['strs'], 297: ['root'], 146: ['capacity'], 703: ['k', 'nums']}
def names(n, name, code): return NAMES.get(n) or ([] if n in H['CALLS'] else [x.strip() for x in re.search(rf'def {name}\((.*?)\)', code)[1].split(',')])
def fields(n, k, args):
    a = [H['value'](x) for x in H['ast'].parse('[' + args + ']', mode='eval').body.elts]; return [H['write'](x) for x in a[:k]] + (['\n'.join(a[k:])] if n in H['CALLS'] else [])
def by_hand(n, name, good, bad, shows, others):
    """What the page needs for “Break it”: names, the possible calls, and an allowed input that still works. All the inputs of the site must be allowed."""
    N = names(n, name, good); job = {'n': n, 'name': name, 'good': good, 'bad': bad, 'names': N}; tries = [H['attempt']({**job, 'fields': fields(n, len(N), a)}) for a in [shows, *others]]
    for a, r in zip([shows, *others], tries):
        if 'no' in r: raise ValueError(f'hunt.py, {n}: {a} isn’t allowed: {r["no"]}')
    if not tries[0].get('hit'): raise ValueError(f'hunt.py, {n}: {shows} doesn’t show the bug')
    see = H['watch']({**job, 'args': tries[0]['args'], 'seed': tries[0]['seed']}); start = next((a for a, r in zip(others, tries[1:]) if not r.get('hit')), others[0])  # 46 is wrong with every input
    if not see['steps']: raise ValueError(f'hunt.py, {n}: there are no steps')
    calls = [' '.join([w] + [x.split(' ')[0] for x in k]) for w, k in H['CALLS'][n][1].items()] if n in H['CALLS'] else None
    return {'names': N, 'try': fields(n, len(N), start), **({'calls': calls} if calls else {}), **({'seed': tries[0]['seed']} if tries[0]['seed'] > 1 else {})}

HERE = os.path.dirname(os.path.abspath(__file__)); read = lambda f: json.load(open(os.path.join(HERE, f), encoding='utf8'))
TESTS, EX = read('tests.json'), {str(x['n']): x for x in read('exercises.json').values()}

def make(job):
    n, own = job; c = next(c for c in E.CODES if c['n'] == int(n) and c.get('nc')); C = c['code'].split('\n'); name = E.CASES[n]['name']; made = E.hashlib.sha1(c['code'].encode()).hexdigest()[:10]
    if own:
        change, shows, why = own; old, new = change.split(' => '); at = [i for i, l in enumerate(C) if l.strip() == old]
        if len(at) != 1: raise ValueError(f'bugs.txt, {n}: {len(at)} lines fit')
        at = at[0]
    else:
        T = TESTS[n]; at, new, shows, why = T['at'], T['line'], T['in'][0], T['why']
        if T['sum'] != made: raise ValueError(f'tests.json is old for {n}')
    if re.fullmatch(r'pass|if (True|False):', new): raise ValueError(f'bugs.txt: {n} needs a better bug than “{new}”')
    bad = C[:at] + [re.match(' *', C[at])[0] + new] + C[at + 1:]; good, wrong = (E.judge.prepare('\n'.join(x), int(n)) for x in (C, bad))
    want = E.run(int(n), name, good, shows, 3)
    if isinstance(want, dict): raise ValueError(f'bugs.txt, {n}: the solution fails with {shows}')
    for seed in range(40 if n == '215' else 1):
        got = E.run(int(n), name, wrong, shows, seed=seed)
        if E.judge.right(int(n), E.judge.read(shows), got, want): raise ValueError(f'bugs.txt, {n}: {shows} doesn’t show the bug')
    for a, w in EX[n]['cases']:
        if not E.judge.right(int(n), E.judge.read(a), E.run(int(n), name, good, a, 3), w): raise ValueError(f'{n}: the solution fails with {a}')
    return n, {'sum': made, 'at': at, 'line': new, 'in': shows, 'got': got, 'want': want, 'why': why, **by_hand(int(n), name, '\n'.join(C), '\n'.join(bad), shows, [EX[n]['cases'][0][0], *TESTS[n]['in'], *(a for a, _ in EX[n]['cases'][1:])])}

if __name__ == '__main__':
    kinds, of, own = [], {}, {}
    for l in open(os.path.join(HERE, 'bugs.txt'), encoding='utf8'):
        l = l.rstrip('\n')
        if not l or l[0] == '#': continue
        if l[0] == '=': kinds.append(l[2:].split(' | '))
        elif m := re.match(r'([a-z]+): (.*)', l):
            for n in m[2].split():
                if n in of: raise ValueError(f'bugs.txt: {n} has two kinds')
                of[n] = m[1]
        else: n, *rest = l.split(' | '); own[n] = rest
    if set(of) != set(TESTS) or set(of.values()) != {k[0] for k in kinds}: raise ValueError(f'bugs.txt, kinds: {set(TESTS) ^ set(of)} {set(of.values()) ^ {k[0] for k in kinds}}')
    with Pool() as pool: out = dict(pool.map(make, [(n, own.get(n)) for n in TESTS]))
    for n in out: out[n]['kind'] = of[n]
    with open(os.path.join(HERE, 'bugs.json'), 'w', encoding='utf8') as f: f.write('{\n"kinds": ' + json.dumps(kinds, ensure_ascii=False) + ',\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in out.items()) + '\n}\n')
    print(len(out), 'bugs of', len(kinds), 'kinds, and each one fails, can be watched and can be fixed')
