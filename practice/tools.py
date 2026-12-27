"""Makes tools.json for the Python toolbox: python3 practice/tools.py (after a change to tools.txt).

It runs all the code, line by line, and checks that every “# → …” is what Python really says."""
import ast, contextlib, hashlib, io, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__)); ARROW = '# → '
def check(where, code, g):
    """Runs the code in g. The arrow stands behind the last line of a statement."""
    lines = code.split('\n'); says = {i + 1: l.split(ARROW, 1)[1] for i, l in enumerate(lines) if ARROW in l}; seen = set()
    for s in ast.parse(code).body:
        want = [says[i] for i in range(s.lineno, s.end_lineno + 1) if i in says]; seen |= {i for i in range(s.lineno, s.end_lineno + 1) if i in says}
        if len(want) > 1: raise ValueError(f'{where}: two arrows in one statement')
        text = '\n'.join(lines[s.lineno - 1 - len(getattr(s, 'decorator_list', [])):s.end_lineno]); out = io.StringIO(); got = None
        try:
            with contextlib.redirect_stdout(out):
                if isinstance(s, ast.Expr): got = repr(eval(compile(ast.Expression(s.value), where, 'eval'), g))
                else: exec(compile(ast.Module([s], []), where, 'exec'), g)
        except Exception as e: got = type(e).__name__
        if out.getvalue(): got = ', '.join(out.getvalue().split('\n')[:-1])
        if want and want[0].startswith('O('): continue  # what it costs, and not what it gives
        if (want[0] if want else None) != got and (want or got not in (None, 'None') and not re.search(r'\.(pop|popleft|appendleft|append|add|heappush|heapify)\(|^insort|^count_down', text)): raise ValueError(f'{where}: {text}\n  gives {got}, and it says {want}')
    if seen != set(says): raise ValueError(f'{where}: an arrow without a statement')

groups, tool, part = [], None, None
raw = open(os.path.join(HERE, 'tools.txt'), encoding='utf8').read()
for l in raw.split('\n'):
    if l.startswith('# ') or l == '#': continue
    if l.startswith('== '): groups.append([l[3:], []])
    elif l.startswith('## '):
        k, emoji, name, what = l[3:].split(' | '); part = 'code'; tool = {'id': k, 'emoji': emoji, 'name': name, 'what': what, 'code': [], 'costs': [], 'ask': '', 'trap': [], 'why': '', 'better': [], 'find': ''}; groups[-1][1].append(tool)
    elif l.startswith('$ '): a, b = l[2:].split(' | ') if l.count(' | ') == 1 else l[2:].rsplit(' | ', 1); tool['costs'].append([a, b])
    elif l.startswith('! '): tool['ask'] = l[2:]; part = 'trap'
    elif l.startswith('= '): tool['why'] = l[2:]; part = 'better'
    elif l.startswith('? '): tool['find'] = l[2:]; part = None
    elif l.strip(): tool[part].append(l)
for _, L in groups:
    for t in L:
        if not all(t.values()) or ARROW not in t['trap'][-1]: raise ValueError(f'tools.txt: something is missing in {t["id"]}')
        g = {}; check(t['id'], '\n'.join(t['code']), g); g = {}; check(f'{t["id"]}, the trap', '\n'.join(t['trap']), g); check(f'{t["id"]}, the better way', '\n'.join(t['better']), g)
json.dump({'sum': hashlib.sha1(raw.encode()).hexdigest()[:10], 'groups': groups}, open(os.path.join(HERE, 'tools.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(sum(len(L) for _, L in groups), 'tools, and every result is right')
