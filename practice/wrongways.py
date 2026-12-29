"""Runs the wrong ways (topics/*/wrong.js) and the better ways: python3 practice/wrongways.py
The wrong code must return what its page says, the better code the right answer, and both the same for the easy example.
It also checks that the lines and the values of each step belong to a real run."""
import json, subprocess, sys
from collections import deque
from math import inf
from pathlib import Path

class TreeNode:
    def __init__(self, val): self.val, self.left, self.right = val, None, None

def tree(vals):
    nodes = [None if v is None else TreeNode(v) for v in vals]; rest = deque(nodes[1:])
    for node in filter(None, nodes):
        if rest: node.left = rest.popleft()
        if rest: node.right = rest.popleft()
    return nodes[0]

def run(code, call, steps=None):
    call = call.replace('null', 'None'); space = {'inf': inf, 'tree': tree}; exec(compile(code, '<page>', 'exec'), space)
    if '.left' in code: call = call.replace('(', '(tree(', 1) + ')'
    def trace(frame, event, arg):
        if frame.f_code.co_filename != '<page>': return None
        if event in ('line', 'call'): steps.append((frame.f_lineno - 1, {k: show(v) for k, v in frame.f_locals.items()}))
        return trace
    if steps is not None: sys.settrace(trace)
    try: return eval(call, space)
    finally: sys.settrace(None)

show = lambda v: str(v.val) if isinstance(v, TreeNode) else str(v)
plain = lambda t: t.replace('−', '-').replace("'", '')
bad = 0
def check(ok, *what):
    global bad
    if not ok: bad += 1; print('FAIL', *what)

pages = json.loads(subprocess.run(['node', Path(__file__).parent.parent / 'build.js', '--wrong'], capture_output=True, text=True, check=True).stdout)
for p in pages:
    ran = []; got = run(p['code'], p['test'], ran)
    check(show(got) == p['gives'], p['id'], 'returns', got); check(show(run(p['good'], p['test'])) == p['right'] != p['gives'], p['id'], 'better way')
    if 'easy' in p: check(show(run(p['code'], p['easy'][0])) == show(run(p['good'], p['easy'][0])) == p['easy'][1], p['id'], 'easy example')
    if 'eg' in p: check(p['eg'][1].lower() == p['right'].lower(), p['id'], 'example')
    # The steps cut the run into pieces: each one has all its lines and no others, and ends with its values. A recursion also visits empty places, so there, other lines may run too.
    loose = '.left' in p['code']; parts = [([int(x) for x in s.split(',') if x] for s in r.split('|')) for r in p['ran'] if r != '|']; parts = [(set(a), set(b)) for a, b in parts]; now = {}
    for k, said in enumerate(p['said']):
        for name, old, new in said:
            if old == '↩': check(plain(new) == plain(p['gives']), p['id'], 'returns', new)
            elif isinstance(new, str): check(old == '' or name not in now or now[name] == plain(old), p['id'], 'step', k + 1, name, 'was', now.get(name), 'not', old); now[name] = plain(new)
    def ends(k, start, end):
        for name, old, new in p['said'][k]:
            if old == '↩' or not isinstance(new, str) or '[' in name: continue
            if not any(v.get(name) == plain(new) for _, v in (ran[start:end + 1] if loose else ran[min(end, len(ran) - 1):][:1])): return False
        return True
    far = [0]
    def fits(k, start):
        far[0] = max(far[0], k)
        if k == len(parts): return start == len(ran)
        must, may = parts[k]; seen = set()
        for end in range(start, len(ran)):
            seen.add(ran[end][0])
            if not loose and seen - must - may: return False
            if must <= seen and ends(k, start, end + 1) and fits(k + 1, end + 1): return True
        return False
    ran = [r for r in ran if r[0]]; check(fits(0, 0), p['id'], 'step', far[0] + 1, 'does not follow the run')
    print(p['id'], p['test'], '->', got, 'instead of', p['right'])
print(len(pages), 'wrong ways,', bad, 'errors'); sys.exit(bad > 0)
