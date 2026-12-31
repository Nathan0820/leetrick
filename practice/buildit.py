"""Runs every line that "Build it" knows (topics/*/build.js) inside the real code: python3 practice/buildit.py

The lines that count as right have to pass. The others have to fail, except for the few in PASS_TOO: the page itself says that they pass."""
import itertools, json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = """const fs = require('fs'), read = f => fs.readFileSync(f, 'utf8'), out = {};
for (const s of fs.readdirSync('topics')) { if (!fs.existsSync(`topics/${s}/build.js`)) continue;
  const BUILD = new Function('STORIES', 'md', read(`topics/${s}/build.js`) + ';return BUILD')({}, x => x), PAGES = new Function(read('book/kit.js') + '\\n' + read(`topics/${s}/classics.js`) + '\\nreturn CLASSIC_PAGES')();
  for (const n in BUILD) out[n] = [PAGES[n].code.split('\\n').map(l => l.split('¤')[0].trimEnd()), BUILD[n].items.filter(x => !x.watch)]; }
console.log(JSON.stringify(out))"""


def two_sum():
    yield ([2, 4, 6, 9, 13], 13), [2, 4]
    for n in range(2, 6):
        for nums in itertools.combinations_with_replacement(range(-2, 6), n):
            pairs = {}
            for i, j in itertools.combinations(range(n), 2):
                pairs.setdefault(nums[i] + nums[j], []).append([i + 1, j + 1])
            for target, found in pairs.items():
                if len(found) == 1:
                    yield (list(nums), target), found[0]


TESTS = {'167': ('twoSum', list(two_sum()))}
PASS_TOO = {'while left <= right:', 'for i in range(len(numbers)):'}


def passes(lines, name, tests):
    scope, steps = {}, 0

    def count(*_):
        nonlocal steps
        steps += 1
        if steps > 500:
            raise TimeoutError
        return count
    try:
        exec('\n'.join(lines), scope)
        for args, want in tests:
            steps = 0
            sys.settrace(count)
            got = scope[name](*args)
            sys.settrace(None)
            if type(got) is not type(want) or got != want:
                return False
        return True
    except Exception:
        return False
    finally:
        sys.settrace(None)


bad = total = 0
for n, (code, items) in json.loads(subprocess.run(['node', '-e', JS], cwd=ROOT, capture_output=True, text=True, check=True).stdout).items():
    name, tests = TESTS[n]
    for x in items:
        old = code[x['line']]
        for line, right in [(old.strip(), True), *((l, True) for l in x.get('same', [])), *((l, l in PASS_TOO) for l, _ in x['wrong'] + x.get('near', []))]:
            total += 1
            if passes([old[:len(old) - len(old.lstrip())] + line if i == x['line'] else l for i, l in enumerate(code)], name, tests) != right:
                bad += 1
                print(f'{n}: {line} should {"pass" if right else "fail"}')
print(f'{total} lines, {bad} to fix')
sys.exit(bad > 0)
