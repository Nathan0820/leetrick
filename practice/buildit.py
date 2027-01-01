"""Runs every line that "Build it" knows (topics/*/build.js) inside the real code: python3 practice/buildit.py

The lines that count as right have to pass. The others have to fail, except for the few in PASS_TOO: the page itself says that they pass."""
import itertools, json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = """const fs = require('fs'), read = f => fs.readFileSync(f, 'utf8'), out = {};
for (const s of fs.readdirSync('topics')) { if (!fs.existsSync(`topics/${s}/build.js`)) continue;
  const BUILD = new Function('STORIES', 'md', read(`topics/${s}/build.js`) + ';return BUILD')({}, x => x), PAGES = new Function(read('book/kit.js') + '\\n' + read(`topics/${s}/classics.js`) + '\\nreturn CLASSIC_PAGES')();
  for (const n in BUILD) out[n] = [PAGES[n].code.split('\\n').map(l => l.split('¤')[0].replace(/\\s+#.*$/, '').trimEnd()), BUILD[n].items.filter(x => !x.watch)]; }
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


def palindromes():
    for text in ['No, on!', 'A man, a plan, a canal: Panama', 'race a car', ' ', '', '0P', 'abba', '1a1', '1a2', 'Abba', *(''.join(x) for n in range(1, 6) for x in itertools.product('aB,1', repeat=n))]:
        bare = [x for x in text.lower() if x.isalnum()]
        yield (text,), bare == bare[::-1]


def triples():
    for nums in [[-1, 0, 1, 2, -1, -4], *(x for n in range(3, 7) for x in itertools.combinations_with_replacement(range(-2, 4), n))]:
        yield (list(nums),), sorted(map(list, {tuple(sorted(x)) for x in itertools.combinations(nums, 3) if sum(x) == 0}))


def rows(shortest):
    return [[1, 6, 2, 5, 4, 7], [3, 0, 2, 0, 4, 1, 2], *(list(x) for n in range(shortest, 7) for x in itertools.product((0, 1, 3, 4) if n < 6 else (0, 2, 3), repeat=n))]


def most_water():
    for x in rows(2):
        yield (x,), max(min(x[i], x[j]) * (j - i) for i, j in itertools.combinations(range(len(x)), 2))


def rain():
    for x in rows(1):
        yield (x,), sum(min(max(x[:i + 1]), max(x[i:])) - x[i] for i in range(len(x)))


TESTS = {'167': ('twoSum', list(two_sum())), '125': ('isPalindrome', list(palindromes())), '15': ('threeSum', list(triples())), '11': ('maxArea', list(most_water())), '42': ('trap', list(rain()))}
ANY_ORDER = {'15'}
PASS_TOO = {('167', 'while left <= right:'), ('167', 'for i in range(len(numbers)):')}


def passes(lines, n):
    name, tests = TESTS[n]
    scope, steps = {}, 0

    def count(*_):
        nonlocal steps
        steps += 1
        if steps > 400:
            raise TimeoutError
        return count
    try:
        exec('\n'.join(lines), scope)
        for args, want in tests:
            steps = 0
            sys.settrace(count)
            got = scope[name](*(a[:] if type(a) is list else a for a in args))
            sys.settrace(None)
            if n in ANY_ORDER and type(got) is list:
                got = sorted(got)
            if type(got) is not type(want) or got != want:
                return False
        return True
    except Exception:
        return False
    finally:
        sys.settrace(None)


bad = total = 0
for n, (code, items) in json.loads(subprocess.run(['node', '-e', JS], cwd=ROOT, capture_output=True, text=True, check=True).stdout).items():
    for x in items:
        rest, old = x.get('with', []), code[x['line']]
        whole = ' '.join(code[i].strip() for i in [x['line'], *rest])
        for line, right in [(whole, True), *((l, True) for l in x.get('same', [])), *((l, (n, l) in PASS_TOO) for l, _ in x['wrong'] + x.get('near', []))]:
            total += 1
            if passes([old[:len(old) - len(old.lstrip())] + line if i == x['line'] else l for i, l in enumerate(code) if i not in rest], n) != right:
                bad += 1
                print(f'{n}: {line} should {"pass" if right else "fail"}')
print(f'{total} lines, {bad} to fix')
sys.exit(bad > 0)
