"""Makes tests.json for the step “Test it” of the mock interview: python3 practice/tests.py (after a change to a solution or tests.txt).

It runs the right and the wrong code. The first input must show the bug, and the two others must not."""
import json, os, re, sys
from multiprocessing import Pool
import exercises as E

HERE = os.path.dirname(os.path.abspath(__file__))
def make(line):
    n, change, *inputs, why = line.split(' | '); n = int(n); old, new = change.split(' => ')
    c = next(c for c in E.CODES if c['n'] == n and c.get('nc')); C = c['code'].split('\n'); at = [i for i, l in enumerate(C) if l.strip() == old]
    if len(at) != 1 or len(inputs) != 3: raise ValueError(f'tests.txt, {n}: {len(at)} lines fit, {len(inputs)} inputs')
    at = at[0]; bad = C[:at] + [re.match(' *', C[at])[0] + new] + C[at + 1:]; name = E.CASES[str(n)]['name']; good, wrong = (E.judge.prepare('\n'.join(x), n) for x in (C, bad)); out = []
    for i, a in enumerate(inputs):
        want = E.run(n, name, good, a, 3)
        if isinstance(want, dict): raise ValueError(f'tests.txt, {n}: the solution fails with {a}')
        for seed in range(40 if n == 215 else 1):  # 215 picks at random
            got = E.run(n, name, wrong, a, seed=seed)
            if E.judge.right(n, E.judge.read(a), got, want) != (i > 0): raise ValueError(f'tests.txt, {n}: {a} gives {got}, and it should be {want}')
        out.append([a, want, got])
    # What should come out? The right answer first, then what the wrong code says, then other results.
    say = lambda x: json.dumps(x); answers = [out[0][1]]
    for x in [out[0][2], out[1][1], out[2][1]]:
        if not isinstance(x, dict) and say(x) not in map(say, answers) and len(answers) < 3 and not E.judge.right(n, E.judge.read(out[0][0]), x, answers[0]): answers.append(x)
    if len(answers) < 2: raise ValueError(f'tests.txt, {n}: only one answer to choose from')
    return str(n), {'sum': E.hashlib.sha1(c['code'].encode()).hexdigest()[:10], 'at': at, 'line': new, 'in': [a for a, *_ in out], 'got': out[0][2], 'out': answers, 'why': why}

if __name__ == '__main__':
    lines = [l.rstrip('\n') for l in open(os.path.join(HERE, 'tests.txt'), encoding='utf8') if l[0] not in '#\n']
    with Pool() as pool: out = dict(pool.map(make, lines))
    with open(os.path.join(HERE, 'tests.json'), 'w', encoding='utf8') as f: f.write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in out.items()) + '\n}\n')
    print(len(out), 'bugs, each one found by one of three inputs')
