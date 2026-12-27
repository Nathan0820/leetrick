// Every lesson: the trick, a LeetCode problem, Python code, a step generator, a quiz and practice links.
// In `code`, text after ¤ is a tag; a step names a tag to say which lines are running (one tag can mark several lines).
// Each step is add(tag, note, stage, memory, options). Text fields use `code` and **bold**.

const md = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/`([^`]+)`/g, (_, c) => `<code${c.length < 19 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*([^*]+)\*\*/g, (_, b) => `<b${/^\S+ .{1,9}$/.test(b) ? ' class="nb"' : ''}>${b}</b>`);
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const num = x => String(x).replace('-', '−');
const pad = (arr, n) => [...arr, ...Array(Math.max(0, n - arr.length)).fill('')];

const tags = (ptr, i, tone = 0) => Object.entries(ptr).map(([k, at], j) => at === i ? `<i class="p${j + tone}">${k}</i>` : '').join('');

// ---------- drawing helpers (return HTML strings) ----------
// A row of cells. ptr: {name: index}. bars: [from, to, class, text] line up under the cells; room reserves space for them.
function row(arr, { label = '', cls = () => '', names, ptr, bars, room = 0, max = 60, tone = 0 } = {}) {
  // Pointers are blue, pink, yellow in the order given; tone shifts that, so a second row can start with pink.
  const cols = `style="grid-template-columns:repeat(${arr.length},minmax(0,${max}px))`;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="row" ${cols}">${arr.map((v, i) => `<div class="cell ${cls(i)}">${v}</div>`).join('')}${names ? names.map(x => `<small>${x}</small>`).join('') : ''}${ptr ? arr.map((_, i) => `<div class="ptrs">${tags(ptr, i, tone)}</div>`).join('') : ''}</div>${room
    ? `<div class="row bars" ${cols};min-height:${room * 27}px">${(bars || []).map(([a, b, c, t]) => `<i class="${c}" style="grid-column:${a + 1}/${b + 2}">${t}</i>`).join('')}</div>` : ''}</div>`;
}
const grid = (m, cls, max = 60) => `<div class="grid" style="grid-template-columns:repeat(${m[0].length},minmax(0,${max}px))">${m.map((r, i) => r.map((v, j) => `<div class="cell ${cls(i, j)}">${v}</div>`).join('')).join('')}</div>`;
const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>`;

const hills = (a, cls, ptr, unit) => `<div class="hills">${a.map((v, x) => `<div class="col"><div class="hill ${cls(x)}" style="height:${v * unit + 12}px"><b>${v}</b></div><small>${x}</small><div class="ptrs">${tags(ptr, x)}</div></div>`).join('')}</div>`;
// The panel under the drawing. A third entry gives a chip a color class.
const chips = list => `<div class="chips">${list.map(([k, v, c = '']) => `<span class="chip ${c}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>`).join('')}${list.length ? '' : '<em>Nothing yet</em>'}</div>`;
const panel = (icon, title, html) => `<p>${icon} ${title}</p>${html}`;

const s1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// The stack itself, bottom on the left. Items are values or [value, detail]; the top one is marked.
const pile = (title, items) => panel('🥞', title, items.length ? `<div class="chips">${items.map((x, i) => { const [a, b] = [].concat(x), top = i === items.length - 1;
  return `<span class="chip ${top ? 'top' : ''}"><b>${num(a)}</b>${b === undefined ? '' : `<i>${num(b)}</i>`}</span>`; }).join('')}<em>← top</em></div>` : '<div class="chips"><em>Empty</em></div>');

const LESSONS = [
// ------------------------------------------------------------------ nested things
{
  id: 'store-positions', emoji: '📍', name: 'Store positions, not letters', group: 'Nested things',
  signal: 'Fix the brackets, don’t just check them', lc: [1249, 'Minimum Remove to Make Valid Parentheses', 'minimum-remove-to-make-valid-parentheses', 'Medium'],
  idea: ['In Valid Parentheses, you push the bracket itself. But if you want to **fix** the string, you need to know where the troublemakers are. So push the **index** instead.',
    'You lose nothing, because `s[index]` still gives you the letter. And you gain a lot: positions, distances, and the exact spots to repair.',
    'In the end there are two kinds of troublemakers. A `)` that arrives when the stack is empty has no partner. And every `(` still on the stack never found one.'],
  push: 'The index of every open bracket.', pop: 'When a closing bracket arrives.', why: 'A closing bracket always belongs to the most recent open one, and that’s the top.', cost: 'O(n) time and space.',
  problem: 'Remove as few brackets as possible so that the string is valid. Here: `s = "(a))b(c"`.',
  trap: 'Don’t forget what’s **left on the stack** at the end. Those open brackets have to go too.',
  code: `def minRemoveToMakeValid(s):
    stack, remove = [], set()¤init
    for i, char in enumerate(s):¤skip
        if char == "(":
            stack.append(i)¤open
        elif char == ")":
            if stack:
                stack.pop()¤close
            else:
                remove.add(i)¤extra
    remove.update(stack)¤rest
    kept = [char for i, char in enumerate(s)¤done
            if i not in remove]¤done
    return "".join(kept)¤done`, jump: 'Next letter ⏭',
  run(add) {
    const s = [...'(a))b(c'], st = [], rm = new Set(), ok = new Set();
    const m = () => pile('Open brackets, by index', st);
    const view = i => row(s, { names: range(0, 6), cls: x => rm.has(x) ? 'off' : x === i ? 'now' : st.includes(x) ? 'a' : ok.has(x) ? 'hit' : '', ptr: { i } });
    add('init', 'An empty stack for open brackets, and an empty set for the ones we’ll remove.', view(), m());
    s.forEach((c, i) => {
      if (c === '(') { st.push(i); add('open', `An open bracket. Push its **index ${i}**.`, view(i), m(), { g: 1 }); }
      else if (c === ')') { if (st.length) { const j = st.pop(); ok.add(i).add(j); add('close', `This one closes the bracket at index **${j}**, the top. Both are fine.`, view(i), m(), { g: 1 }); } else { rm.add(i); add('extra', `The stack is empty, so this bracket has **no partner**. Mark index ${i} for removal.`, view(i), m(), { g: 1 }); } }
      else add('skip', `A letter. It always stays.`, view(i), m(), { g: 1 });
    });
    [...st].forEach(i => rm.add(i)); add('rest', `Index **${st.join(', ')}** is still on the stack. It was never closed, so it goes too.`, view(), m(), { g: 1 });
    const out = s.filter((_, i) => !rm.has(i)).join(''); st.length = 0; add('done', `What stays is **${out}**. 🎉`, view(), m(), { win: 1 });
    return out;
  }, expect: '(a)bc',
  quiz: [['You push indexes. How do you still find out **which** bracket is on top?', ['Keep a second stack with the letters', 'Read `s[stack[-1]]`', 'Search the string from the start'], 1, 'The index leads you to the letter. The other way around doesn’t work.'],
    ['You only want to know **how many** brackets to add (LC 921). What’s enough?', ['A stack of indexes', 'Two counters', 'A stack and a set'], 1, 'With one kind of bracket, the stack holds only equal things. So its size is all you need.']],
  practice: [[921, 'Minimum Add to Make Parentheses Valid', 'minimum-add-to-make-parentheses-valid', 'Medium'], [1541, 'Minimum Insertions to Balance a Parentheses String', 'minimum-insertions-to-balance-a-parentheses-string', 'Medium'], [1190, 'Reverse Substrings Between Each Pair of Parentheses', 'reverse-substrings-between-each-pair-of-parentheses', 'Medium']],
},
{
  id: 'wall-at-the-bottom', emoji: '🧱', name: 'Keep a wall at the bottom', group: 'Nested things',
  signal: 'The longest stretch that is valid', lc: [32, 'Longest Valid Parentheses', 'longest-valid-parentheses', 'Hard'],
  idea: ['With indexes on the stack, you can measure. After you pop a pair, look at the **new top**. It’s the last position that isn’t part of a valid stretch. So the stretch reaches from just after it to where you are.',
    'What if nothing is left? Then you’d have no place to measure from. So keep a **wall** at the bottom: the index just before the stretch could begin. At the start, that’s −1.',
    'If a `)` pops the wall itself, it has no partner. Nothing valid can ever cross it, so it becomes the new wall.'],
  push: 'Open brackets, on top of one wall.', pop: 'For every closing bracket.', why: 'Everything between the new top and here has been matched completely.', cost: 'O(n) time and space.',
  problem: 'Return the length of the longest valid stretch of brackets. Here: `s = "())(()())"`.',
  trap: 'Measure **after** popping, from the new top. Measuring from the bracket you popped misses pairs that stand side by side, like `()()`.',
  code: `def longestValidParentheses(s):
    stack, best = [-1], 0¤init
    for i, char in enumerate(s):
        if char == "(":
            stack.append(i)¤open
        else:
            stack.pop()¤pop
            if stack:
                best = max(best, i - stack[-1])¤measure
            else:
                stack.append(i)¤wall
    return best¤done`, jump: 'Next bracket ⏭',
  run(add) {
    const s = [...'())(()())'], st = [-1]; let best = 0, at;
    const m = () => pile('Wall first, then open brackets', st.map((x, i) => [i ? '(' : 'wall', 'at ' + num(x)]));
    const view = (i, a, b) => row(s, { names: range(0, 8), cls: x => x >= a && x <= b ? 'hit' : x === i ? 'now' : x === st[0] ? 'bad' : st.includes(x) ? 'a' : x > i ? '' : 'dim', ptr: { i } }) + facts({ Longest: best });
    add('init', 'Put the wall at −1, just before the string.', view(-1), m());
    s.forEach((c, i) => {
      if (c === '(') { st.push(i); add('open', `Open. Push index ${i}.`, view(i), m(), { g: 1 }); return; }
      const p = st.pop(); add('pop', st.length ? `Close. Pop index ${p}, its partner.` : 'Close. But we just popped **the wall**, so this bracket has no partner.', view(i), m(), { g: 1 });
      if (st.length) { const n = i - st.at(-1), more = n > best; if (more) { best = n; at = [st.at(-1) + 1, i]; } add('measure', `The new top is ${num(st.at(-1))}. So the stretch has length ${i} − ${st.at(-1) < 0 ? '(−1)' : st.at(-1)} = **${n}**${more ? ', a new best' : ''}.`, view(i, st.at(-1) + 1, i), m()); }
      else { st.push(i); add('wall', `Index ${i} is the **new wall**. Nothing valid can cross it.`, view(i), m()); }
    });
    add('done', `The longest valid stretch has length **${best}**. 🎉`, view(-1, ...at), m(), { win: 1 });
    return best;
  }, expect: 6,
  quiz: [['What does the wall at −1 do for `s = "()"`?', ['It gives 1 − (−1) = 2', 'It stops the loop at the right moment', 'It counts as a third bracket'], 0, 'Without it, the stack would be empty after the pop, and there’d be nothing to measure from.'],
    ['How many walls are on the stack at the same time?', ['One for each unmatched `)`', 'As many as there are open brackets', 'Always exactly one'], 2, 'A new wall comes only after the old one has been popped.']],
  practice: [[856, 'Score of Parentheses', 'score-of-parentheses', 'Medium'], [1021, 'Remove Outermost Parentheses', 'remove-outermost-parentheses', 'Easy'], [1963, 'Minimum Number of Swaps to Make the String Balanced', 'minimum-number-of-swaps-to-make-the-string-balanced', 'Medium']],
},
{
  id: 'two-counters', emoji: '🃏', name: 'Track a range, not a stack', group: 'Nested things',
  signal: 'Wildcards that can be one thing or another', lc: [678, 'Valid Parenthesis String', 'valid-parenthesis-string', 'Medium'],
  idea: ['With only one kind of bracket, the stack is just a **number**: how many are open. But a `*` can be `(`, `)` or nothing, so that number isn’t certain anymore.',
    'Trying all three each time explodes. So don’t choose. Track the **range** of what’s possible: the lowest and the highest number of open brackets. Every value in between can be reached as well.',
    'A `*` makes the range wider on both sides. If the highest drops below 0, there are too many `)` no matter what. And if 0 is possible at the end, you’ve won.'],
  push: 'Nothing. Two numbers replace the stack.', pop: 'A closing bracket lowers both numbers.', why: 'Each `*` changes the count by −1, 0 or +1, so no value in the range is ever skipped.', cost: 'O(n) time and O(1) space.',
  problem: 'A `*` can stand for `(`, for `)` or for nothing. Can the string be valid? Here: `s = "(*))(*"`.',
  trap: 'The lowest count can’t go below 0. If it does, set it back to 0. It only means that some `*` shouldn’t have been a `)`.',
  code: `def checkValidString(s):
    min_open = max_open = 0¤init
    for char in s:
        min_open += 1 if char == "(" else -1¤step
        max_open += -1 if char == ")" else 1¤step
        if max_open < 0:
            return False
        min_open = max(min_open, 0)¤clamp
    return min_open == 0¤done`, jump: 'Next letter ⏭',
  run(add) {
    const s = [...'(*))(*']; let lo = 0, hi = 0;
    const m = () => panel('🃏', 'Open brackets', chips([['lowest', lo], ['highest', hi]]));
    const view = i => row(s, { label: 's', cls: x => x === i ? 'now' : x < i ? 'dim' : '', ptr: { i } }) + row(range(0, 3), { label: 'How many brackets could be open?', cls: x => x >= Math.max(lo, 0) && x <= hi ? 'hit' : '' });
    add('init', 'At the start, exactly 0 brackets are open.', view(-1), m());
    s.forEach((c, i) => {
      lo += c === '(' ? 1 : -1; hi += c === ')' ? -1 : 1;
      add('step', c === '(' ? 'An open bracket: both numbers go **up**.' : c === ')' ? 'A closing bracket: both numbers go **down**.' : 'A `*` could be anything, so the range gets **wider** on both sides.', view(i), m(), { g: 1 });
      if (lo < 0) { lo = 0; add('clamp', 'The lowest can’t be negative. Set it back to **0**.', view(i), m()); }
    });
    add('done', '**0** open brackets is possible at the end, so the answer is **true**. For example, as `(())()`. 🎉', view(6), m(), { win: 1 });
    return lo === 0;
  }, expect: true,
  quiz: [['The highest count drops to −1. What does that mean?', ['The string needs one more `*`, so keep going', 'There are too many `)`, whatever the `*` are', 'The lowest count has to be set to 0'], 1, 'Even with every `*` as an open bracket, there aren’t enough of them.'],
    ['Why doesn’t this work with three kinds of brackets?', ['The order matters, not just how many', 'The numbers would get far too large', 'A `*` could only be a round bracket'], 0, 'In `([)]`, the counts are perfect, but the nesting is wrong. Then you need a real stack.']],
  practice: [[2116, 'Check if a Parentheses String Can Be Valid', 'check-if-a-parentheses-string-can-be-valid', 'Medium'], [1614, 'Maximum Nesting Depth of the Parentheses', 'maximum-nesting-depth-of-the-parentheses', 'Easy'], [2267, 'Check if There Is a Valid Parentheses String Path', 'check-if-there-is-a-valid-parentheses-string-path', 'Hard']],
},
{
  id: 'save-your-place', emoji: '🔖', name: 'Save your place, start fresh', group: 'Nested things',
  signal: 'Something inside something inside something', lc: [394, 'Decode String', 'decode-string', 'Medium'],
  idea: ['When a new level opens, you have unfinished work. So **bookmark it**: push everything you need to continue later. Then start the inner level with a clean slate.',
    'When the level closes, you hold a finished result. Pop the bookmark, and combine the two: what was there before, plus the inner result.',
    'That’s exactly what recursion does behind the scenes. The question to ask is always the same: **what do I need to remember to pick up where I left off?** Here, it’s the text so far and the number.'],
  push: 'The unfinished text, and how often to repeat.', pop: 'When a level closes.', why: 'The level that opened last is always the first to close.', cost: 'O(length of the result) time and space.',
  problem: '`3[b]` means that b is written three times. Decode the string. Here: `s = "2[a3[b]]c"`.',
  trap: 'A number can have several digits. Use `count * 10 + digit`, or `12[a]` will go wrong.',
  code: `def decodeString(s):
    stack, text, count = [], "", 0¤init
    for char in s:
        if char.isdigit():
            count = count * 10 + int(char)¤digit
        elif char == "[":
            stack.append((text, count))¤open
            text, count = "", 0¤open
        elif char == "]":
            before, times = stack.pop()¤close
            text = before + text * times¤close
        else:
            text += char¤letter
    return text¤done`, jump: 'Next letter ⏭',
  run(add) {
    const s = [...'2[a3[b]]c'], st = []; let t = '', c = 0; const q = x => `“${x}”`;
    const m = () => pile('Bookmarks: text so far, and repeats', st.map(([a, b]) => [q(a), '× ' + b]));
    const view = i => row(s, { cls: x => x === i ? 'now' : x < i ? 'dim' : '', ptr: { i } }) + facts({ Text: q(t), Number: c || '–' });
    add('init', 'No text yet, no number, and no bookmarks.', view(-1), m());
    s.forEach((x, i) => {
      if (/\d/.test(x)) { c = c * 10 + +x; add('digit', `A number: **${c}**. Keep it for the bracket that follows.`, view(i), m(), { g: 1 }); }
      else if (x === '[') { const o = t, k = c; st.push([t, c]); t = ''; c = 0; add('open', `A new level. Bookmark ${q(o)} and × ${k}, then **start fresh**.`, view(i), m(), { g: 1 }); }
      else if (x === ']') { const u = t, [b, k] = st.pop(); t = b + t.repeat(k); add('close', `The level is done. Pop the bookmark: ${q(b)} plus ${k} times ${q(u)} makes **${q(t)}**.`, view(i), m(), { g: 1 }); }
      else { t += x; add('letter', `Add **${x}** to the text of this level.`, view(i), m(), { g: 1 }); }
    });
    add('done', `The decoded text is **${t}**. 🎉`, view(9), m(), { win: 1 });
    return t;
  }, expect: 'abbbabbbc',
  quiz: [['In `10[a2[b]]`, what’s on the stack while you read the b?', ['Only (“a”, 2), the current level', '(“”, 10) and (“a”, 2)', '10, a, 2 and b, one by one'], 1, 'Two levels are open, so there are two bookmarks. The a belongs to the outer level.'],
    ['When does this get into trouble if you use recursion instead?', ['When the string has many letters', 'When the numbers are large', 'When the nesting is very deep'], 2, 'Python allows about 1,000 nested calls. Your own stack only needs memory.']],
  practice: [[726, 'Number of Atoms', 'number-of-atoms', 'Hard'], [385, 'Mini Parser', 'mini-parser', 'Medium'], [71, 'Simplify Path', 'simplify-path', 'Medium']],
},
{
  id: 'wait-with-the-plus', emoji: '➕', name: 'Wait with the plus', group: 'Nested things',
  signal: 'Evaluate a formula with + − × ÷', lc: [227, 'Basic Calculator II', 'basic-calculator-ii', 'Medium'],
  idea: ['In `14 - 5 / 2`, you can’t subtract right away, because the 5 still belongs to the division. So **wait with plus and minus**: push the number, with its sign, and move on.',
    'Multiplication and division can’t wait, but they don’t have to. Their left partner is the **top of the stack**. Pop it, calculate, and push the result.',
    'At the end, only additions are left. The sum of the stack is the answer. And because a minus is stored as a negative number, you never have to subtract.'],
  push: 'Numbers that only have to be added.', pop: 'When × or ÷ needs its left partner.', why: 'The top is exactly the number just before the × or ÷.', cost: 'O(n) time and space.',
  problem: 'Calculate the formula. Division cuts off the decimals. Here: `s = "14-5/2*3+1"`.',
  trap: 'In Python, `-5 // 2` is −3, because it rounds **down**. The problem wants −2, so use `int(a / b)`.',
  code: `def calculate(s):
    stack, number, sign = [], 0, "+"¤init
    for char in s + "+":
        if char.isdigit():
            number = number * 10 + int(char)¤digit
        elif char != " ":
            if sign == "+":¤plus
                stack.append(number)¤plus
            elif sign == "-":¤minus
                stack.append(-number)¤minus
            elif sign == "*":¤times
                stack.append(stack.pop() * number)¤times
            else:¤divide
                stack.append(int(stack.pop() / number))¤divide
            number, sign = 0, char
    return sum(stack)¤done`, jump: 'Next number ⏭',
  run(add) {
    const s = [...'14-5/2*3+1'], st = []; let n = 0, g = '+'; const show = { '*': '×', '/': '÷', '-': '−', '+': '+' };
    const m = () => pile('Numbers waiting to be added', st);
    const view = i => row([...s.map(x => show[x] || x), '+'], { cls: x => x === i ? 'now' : x === 10 ? 'ghost' : x < i ? 'dim' : '', ptr: { i } }) + facts({ Number: n, 'Sign before it': show[g] });
    add('init', 'Imagine a + in front of the first number. We also add one at the end, so the last number gets handled.', view(-1), m());
    [...s, '+'].forEach((x, i) => {
      if (/\d/.test(x)) { n = n * 10 + +x; add('digit', `Read a digit. The number is **${n}**.`, view(i), m()); return; }
      const v = view(i);
      if (g === '+') { st.push(n); add('plus', `The number ${n} is complete, and its sign is +. **Push ${n}**.`, v, m(), { g: 1 }); }
      if (g === '-') { st.push(-n); add('minus', `The sign before ${n} is −. Push **${num(-n)}**, but don’t subtract yet.`, v, m(), { g: 1 }); }
      if (g === '*') { const p = st.pop(); st.push(p * n); add('times', `The sign is ×, and that can’t wait. Pop ${num(p)}: ${num(p)} × ${n} = **${num(p * n)}**.`, v, m(), { g: 1 }); }
      if (g === '/') { const p = st.pop(), r = Math.trunc(p / n); st.push(r); add('divide', `The sign is ÷, and that can’t wait. Pop ${num(p)}: ${num(p)} ÷ ${n} is ${num(p / n)}, cut off to **${num(r)}**.`, v, m(), { g: 1 }); }
      n = 0; g = x;
    });
    const r = st.reduce((a, b) => a + b, 0); add('done', `Add up the stack: ${st.map(x => x < 0 ? `(${num(x)})` : x).join(' + ')} = **${r}**. 🎉`, view(11), m(), { win: 1 });
    return r;
  }, expect: 9,
  quiz: [['Now there are parentheses too (LC 224). What do you do at a `(`?', ['Skip it, since the order stays the same', 'Calculate everything on the stack at once', 'Push the result and sign so far, then start fresh'], 2, 'It’s the bookmark trick again. At the `)`, you pop them and combine.'],
    ['Why does the code loop over `s + "+"`?', ['The last number needs a sign after it', 'The first number needs a sign before it', 'The sum would be too small by one'], 0, 'A number is only handled when the **next** sign arrives. The extra + plays that role for the last one.']],
  practice: [[224, 'Basic Calculator', 'basic-calculator', 'Hard'], [772, 'Basic Calculator III', 'basic-calculator-iii', 'Hard', 1], [1006, 'Clumsy Factorial', 'clumsy-factorial', 'Medium']],
},
{
  id: 'who-is-running', emoji: '⏱️', name: 'Pause and resume', group: 'Nested things',
  signal: 'Tasks that interrupt each other, with start and end times', lc: [636, 'Exclusive Time of Functions', 'exclusive-time-of-functions', 'Medium'],
  idea: ['When a function calls another, the first one pauses. Whoever is running right now is on **top of the stack**, and everyone below is waiting.',
    'So keep one more number: **since when** the current one has been running. At every event, someone’s time ends. Credit it to the top, and set the clock to now.',
    'You never have to subtract the inner time later, because the waiting ones simply don’t get any.'],
  push: 'A function when it starts.', pop: 'When it ends.', why: 'At any moment, exactly one function is running, and it’s the top.', cost: 'O(number of log lines) time.',
  problem: 'One CPU runs functions that call each other. Return how long each one ran itself, without the ones it called. Here: function 0 runs from 0 to 7 and calls 1 (from 2 to 4) and 2 (only 5).',
  trap: 'An end time counts to the **end** of that second. So add 1 when a function ends, and let the next one begin at `time + 1`.',
  code: `def exclusiveTime(n, logs):
    total, stack, since = [0] * n, [], 0¤init
    for log in logs:
        name, kind, time = log.split(":")
        name, time = int(name), int(time)
        if kind == "start":
            if stack:
                total[stack[-1]] += time - since¤pause
            stack.append(name)¤start
            since = time¤start
        else:
            total[stack.pop()] += time - since + 1¤end
            since = time + 1¤end
    return total¤done`, jump: 'Next event ⏭',
  run(add) {
    const L = [[0, 's', 0], [1, 's', 2], [1, 'e', 4], [2, 's', 5], [2, 'e', 5], [0, 'e', 7]], T = [0, 0, 0], st = [], own = Array(8).fill(''); let since = 0;
    const m = () => pile('Who’s running? The top one', st.map(f => ['function ' + f]));
    const view = t => row(own.map(x => x === '' ? '' : x), { label: 'Who ran in each second', names: range(0, 7), cls: x => own[x] === '' ? 'ghost' : 'g' + own[x], ptr: { now: t } }) + facts({ 'Function 0': T[0], 'Function 1': T[1], 'Function 2': T[2] });
    add('init', 'Nobody is running yet, and all times are 0.', view(-1), m());
    const give = (f, a, b) => { for (let x = a; x < b; x++) own[x] = f; T[f] += b - a; };
    for (const [f, k, t] of L) {
      if (k === 's') {
        let g = { g: 1 };
        if (st.length) { const p = st.at(-1), d = t - since; give(p, since, t); add('pause', `Function ${p} gets interrupted. Credit it for ${since === t - 1 ? 'one second' : `${d} seconds`}${d ? '' : ': it had no time at all'}.`, view(t), m(), g); g = {}; }
        st.push(f); since = t; add('start', `Function **${f}** starts at ${t} and is now on top.`, view(t), m(), g);
      } else { st.pop(); const d = t - since + 1; give(f, since, t + 1); since = t + 1; add('end', `Function ${f} ends at ${t}. It ran for **${s1(d, 'second')}** since ${t + 1 - d}.${st.length ? ` Function ${st.at(-1)} continues at ${since}.` : ''}`, view(t), m(), { g: 1 }); }
    }
    add('done', `The times are **${T.join(', ')}**, and together they make 8 seconds. 🎉`, view(-1), m(), { win: 1 });
    return T;
  }, expect: [4, 3, 1],
  quiz: [['A function calls **itself**. What changes?', ['You need a separate stack per function', 'The inner call must be skipped', 'Nothing, it’s simply on the stack twice'], 2, 'Both entries credit the same total, and that’s what the problem asks for.'],
    ['How can you check your result quickly?', ['The times add up to the whole duration', 'Every function has the same time', 'The first function has the longest time'], 0, 'As long as someone is always running, no second is lost, and none is counted twice.']],
  practice: [[388, 'Longest Absolute File Path', 'longest-absolute-file-path', 'Medium'], [341, 'Flatten Nested List Iterator', 'flatten-nested-list-iterator', 'Medium'], [591, 'Tag Validator', 'tag-validator', 'Hard']],
},
// ------------------------------------------------------------------ settle with the top
{
  id: 'count-the-run', emoji: '🔢', name: 'Put a counter on top', group: 'Settle with the top',
  signal: 'Groups of k equal neighbors disappear', lc: [1209, 'Remove All Adjacent Duplicates in String II', 'remove-all-adjacent-duplicates-in-string-ii', 'Medium'],
  idea: ['When a group vanishes, its neighbors move together and may form a **new** group. Scanning the string again after every removal is far too slow.',
    'A stack does this on its own. When something is popped, the thing before it is back on top, right next to whatever comes. The chain reaction takes care of itself.',
    'And instead of counting back each time, store the **count along with the letter**. One look at the top tells you if the group is complete.'],
  push: 'A letter with its count, if it’s new.', pop: 'When the count reaches k.', why: 'Only the top group can grow, since everything new arrives next to it.', cost: 'O(n) time and space.',
  problem: 'Keep deleting `k` equal letters in a row until you can’t anymore. Here: `s = "abbcccbd"`, `k = 3`.',
  trap: 'After a pop, don’t start the next letter from scratch. The group underneath still has its old count, and it goes on from there.',
  code: `def removeDuplicates(s, k):
    stack = []¤init
    for char in s:
        if stack and stack[-1][0] == char:
            stack[-1][1] += 1¤same
        else:
            stack.append([char, 1])¤new
        if stack[-1][1] == k:
            stack.pop()¤gone
    return "".join(char * times for char, times in stack)¤done`, jump: 'Next letter ⏭',
  run(add) {
    const s = [...'abbcccbd'], k = 3, st = [];
    const m = () => pile('Letters and how many in a row', st.map(([c, n]) => [c, n]));
    const view = i => row(s, { cls: x => x === i ? 'now' : x < i ? 'dim' : '', ptr: { i } });
    add('init', 'Three equal letters in a row disappear. Start with an empty stack.', view(-1), m());
    s.forEach((c, i) => {
      if (st.length && st.at(-1)[0] === c) { st.at(-1)[1]++; add('same', `**${c}** again. The count on top goes up to ${st.at(-1)[1]}.`, view(i), m(), { g: 1 }); }
      else { st.push([c, 1]); add('new', `**${c}** is different from the top, so it starts a new group.`, view(i), m(), { g: 1 }); }
      if (st.at(-1)[1] === k) { st.pop(); add('gone', `Three in a row: **${c.repeat(3)}** disappears. 💥${st.length ? ` Now ${st.at(-1)[0]} is on top again, with its count of ${st.at(-1)[1]}.` : ''}`, view(i), m()); }
    });
    const r = st.map(([c, n]) => c.repeat(n)).join(''); add('done', `What’s left is **${r}**. 🎉`, view(8), m(), { win: 1 });
    return r;
  }, expect: 'ad',
  quiz: [['The stack holds (a, 2) and (b, 2), with k = 3. The next letters are b and a. What’s left?', ['(a, 2) and (a, 1)', 'Nothing', '(a, 3) and (b, 3)'], 1, 'The third b removes the b group. Then a meets its old group with count 2, and that disappears too.'],
    ['With k = 2, do you still need the counts?', ['No, just compare with the top', 'Yes, or groups get mixed up', 'Yes, but only for the first letter'], 0, 'If the letter equals the top, pop it. A count could never be anything but 1.']],
  practice: [[1047, 'Remove All Adjacent Duplicates In String', 'remove-all-adjacent-duplicates-in-string', 'Easy'], [1544, 'Make The String Great', 'make-the-string-great', 'Easy'], [1717, 'Maximum Score From Removing Substrings', 'maximum-score-from-removing-substrings', 'Medium'], [2390, 'Removing Stars From a String', 'removing-stars-from-a-string', 'Medium']],
},
{
  id: 'let-them-fight', emoji: '☄️', name: 'Let them fight at the top', group: 'Settle with the top',
  signal: 'Things that move toward each other and collide', lc: [735, 'Asteroid Collision', 'asteroid-collision', 'Medium'],
  idea: ['Rocks flying right are on the stack. A rock flying left meets the **closest** one first, and that’s the top. If it wins, it meets the next one, and so on.',
    'So one new rock can cause many fights. That’s a `while` loop with three possible endings: the top is destroyed, the new one is destroyed, or both are.',
    'Before you write the loop, ask when there’s a fight **at all**. Only when the top flies right and the new one flies left. In every other case, they never meet.'],
  push: 'Every rock that survives.', pop: 'When the newcomer is at least as big.', why: 'A rock has to get past the top before it can reach anyone below.', cost: 'O(n) time. Each rock is destroyed at most once.',
  problem: 'Positive rocks fly right, negative ones fly left, all equally fast. In a collision the smaller one explodes, and with equal sizes both do. Which are left? Here: `asteroids = [4,7,-5,-7,-6,3]`.',
  trap: 'A rock flying left, followed by one flying right, never collide. They move **apart**.',
  code: `def asteroidCollision(asteroids):
    stack = []¤init
    for rock in asteroids:
        alive = True
        while alive and rock < 0 and stack and stack[-1] > 0:
            alive = stack[-1] < -rock¤fight
            if stack[-1] <= -rock:
                stack.pop()¤fight
        if alive:
            stack.append(rock)¤stay
    return stack¤done`, jump: 'Next rock ⏭',
  run(add) {
    const a = [4, 7, -5, -7, -6, 3], st = []; const sh = x => x > 0 ? x + ' →' : '← ' + -x;
    const m = () => pile('Rocks still flying', st.map(sh));
    const view = (i, c = 'now') => row(a.map(num), { names: a.map(x => x > 0 ? '→' : '←'), cls: x => x === i ? c : x < i ? 'dim' : '', ptr: { rock: i } });
    add('init', 'The arrows show where each rock is flying. The stack holds the survivors.', view(-1), m());
    a.forEach((r, i) => {
      let alive = true, g = { g: 1 };
      while (alive && r < 0 && st.length && st.at(-1) > 0) { const t = st.at(-1); alive = t < -r; if (t <= -r) st.pop();
        add('fight', `**${-r} against ${t}**, head-on. ${t < -r ? `The ${t} explodes, and ${num(r)} flies on.` : t === -r ? 'They’re equal, so **both** explode.' : `The ${-r} explodes, and the ${t} doesn’t even notice.`}`, view(i, alive ? 'now' : 'bad'), m(), g); g = {}; }
      if (alive) { const t = st.at(-1); st.push(r); add('stay', `${r > 0 ? `**${r}** flies right${t < 0 ? ', away from the top' : ''}.` : `Nobody is in the way anymore. **${num(r)}** flies left.`} It goes on the stack.`, view(i), m(), g); }
    });
    add('done', `The survivors are **${st.map(num).join(' and ')}**. They fly apart forever. 🎉`, view(6), m(), { win: 1 });
    return st;
  }, expect: [-6, 3],
  quiz: [['The stack is `[-3, 5]`, and −9 arrives. What’s left?', ['`[-9]`', '`[-3, -9]`', '`[-3, 5, -9]`'], 1, 'The 5 explodes. The −3 also flies left, so −9 never catches up with it.'],
    ['Can you count the collisions without a stack, if every crash makes both stop (LC 2211)?', ['No, the order of the crashes matters', 'Only if all rocks have the same size', 'Yes, everyone who isn’t flying off the edge crashes'], 2, 'Cut off the ones flying left at the front and right at the back. Everyone else who is moving will crash.']],
  practice: [[2751, 'Robot Collisions', 'robot-collisions', 'Hard'], [2211, 'Count Collisions on a Road', 'count-collisions-on-a-road', 'Medium'], [2197, 'Replace Non-Coprime Numbers in Array', 'replace-non-coprime-numbers-in-array', 'Hard']],
},
{
  id: 'just-play-it', emoji: '🎬', name: 'Just play it through', group: 'Settle with the top',
  signal: 'Is this order possible with a stack?', lc: [946, 'Validate Stack Sequences', 'validate-stack-sequences', 'Medium'],
  idea: ['You get two lists: the order things went on, and the order they came off. Is that possible? Don’t look for a formula. **Play it through** with a real stack.',
    'The only question is when to pop. The answer: **as soon as you can**. If the top is the next one that has to come off, take it now.',
    'Why not wait? Anything you’d push first would land on top of it, and would have to come off earlier. But the list says that this one is next.'],
  push: 'The next item in the push order.', pop: 'While the top is the next item to come off.', why: 'Waiting would only bury the item you need next.', cost: 'O(n) time and space.',
  problem: 'All numbers are different. Could these pushes and pops come from the same stack? Here: `pushed = [1,2,3,4,5]`, `popped = [2,4,3,1,5]`.',
  trap: 'Use `while` for the pops, not `if`. One push can set free several at once.',
  code: `def validateStackSequences(pushed, popped):
    stack, next_pop = [], 0¤init
    for num in pushed:
        stack.append(num)¤push
        while stack and stack[-1] == popped[next_pop]:
            stack.pop()¤pop
            next_pop += 1¤pop
    return not stack¤done`, jump: 'Next push ⏭',
  run(add) {
    const a = [1, 2, 3, 4, 5], b = [2, 4, 3, 1, 5], st = []; let i = 0;
    const m = () => pile('The stack right now', st);
    const view = k => row(a, { label: 'pushed', cls: x => x === k ? 'now' : x < k ? 'dim' : '' }) + row(b, { label: 'popped', cls: x => x < i ? 'hit' : x === i ? 'b' : '', ptr: { next_pop: i }, tone: 1 });
    add('init', 'The first one that has to come off is 2.', view(-1), m());
    a.forEach((x, k) => {
      st.push(x); add('push', `Push **${x}**. ${x === b[i] ? 'That’s the one we’re waiting for!' : `We’re waiting for ${b[i]}, so go on.`}`, view(k), m(), { g: 1 });
      while (st.length && st.at(-1) === b[i]) { st.pop(); i++; add('pop', `The top is **${b[i - 1]}**, just what’s next. Pop it. ${i < 5 ? `Now we wait for ${b[i]}.` : ''}`, view(k), m()); }
    });
    add('done', 'The stack is empty, so the order is possible: **true**. 🎉', view(5), m(), { win: 1 });
    return !st.length;
  }, expect: true,
  quiz: [['`pushed = [1,2,3]`. Which order can **never** come off?', ['3, 2, 1', '3, 1, 2', '2, 1, 3'], 1, 'When 3 comes off first, 1 and 2 are still on the stack, with 2 on top. So 1 can’t come next.'],
    ['Can you do it without extra memory?', ['Yes, use the front of `pushed` as the stack', 'No, a stack always needs its own list', 'Yes, but only for sorted numbers'], 0, 'The stack is never larger than the part you’ve already read. So a write pointer is enough, as on the two pointers site.']],
  practice: [[1441, 'Build an Array With Stack Operations', 'build-an-array-with-stack-operations', 'Medium'], [2696, 'Minimum String Length After Removing Substrings', 'minimum-string-length-after-removing-substrings', 'Easy'], [331, 'Verify Preorder Serialization of a Binary Tree', 'verify-preorder-serialization-of-a-binary-tree', 'Medium']],
},
{
  id: 'throw-out-the-bigger', emoji: '🗑️', name: 'Throw out the bigger one', group: 'Settle with the top',
  signal: 'The smallest result after removing k items', lc: [402, 'Remove K Digits', 'remove-k-digits', 'Medium'],
  idea: ['Which matters more, the first digit or the last? The **first**, always. So whenever a smaller digit arrives and the one before it is larger, throw the larger one out. The number shrinks at the most valuable spot you can still reach.',
    'The kept digits form a stack. The newcomer looks at the top and throws out larger ones, one after another, as long as you have removals left.',
    'If you still have some left at the end, the digits are already in rising order. Then the largest are at the back, so cut them off there.'],
  push: 'Every digit.', pop: 'While the top is larger and you may still remove.', why: 'A smaller digit further left beats anything that could happen further right.', cost: 'O(n) time and space.',
  problem: 'Remove `k` digits so that the number becomes as small as possible. Here: `num = "5283417"`, `k = 3`.',
  trap: 'Three things to do at the end: cut off unused removals, strip zeros at the front, and return `"0"` if nothing is left.',
  code: `def removeKdigits(num, k):
    stack = []¤init
    for digit in num:
        while k and stack and stack[-1] > digit:
            stack.pop()¤throw
            k -= 1¤throw
        stack.append(digit)¤keep
    if k:
        stack = stack[:-k]
    return "".join(stack).lstrip("0") or "0"¤done`, jump: 'Next digit ⏭',
  run(add) {
    const a = [...'5283417'], st = []; let k = 3;
    const m = () => pile('Digits we keep', st);
    const view = i => row(a, { cls: x => x === i ? 'now' : x < i ? 'dim' : '', ptr: { i } }) + facts({ 'Removals left': k });
    add('init', 'We may remove three digits. The stack will hold the ones we keep.', view(-1), m());
    a.forEach((d, i) => {
      let g = { g: 1 };
      while (k && st.length && st.at(-1) > d) { const t = st.pop(); k--; add('throw', `${t} stands in front of the smaller ${d}. **Throw out ${t}**.`, view(i), m(), g); g = {}; }
      const t = st.at(-1); st.push(d); add('keep', `${t === undefined ? 'The stack is empty.' : t > d ? `${t} is larger, but we have **no removals left**.` : `${t} isn’t larger, so it stays.`} Push ${d}.`, view(i), m(), g);
    });
    const r = st.join('').replace(/^0+/, ''); add('done', `The smallest number is **${r}**. 🎉`, view(7), m(), { win: 1 });
    return r;
  }, expect: '2317',
  quiz: [['`num = "12345"`, `k = 2`. What’s the result?', ['345', '145', '123'], 2, 'Nothing gets thrown out during the loop. So the two removals come off the end.'],
    ['Find the smallest subsequence of length k (LC 1673). What’s the connection?', ['There is none, since the order may change', 'Keeping k means removing n − k', 'It only works when k is half of n'], 1, 'It’s the same loop. Just count removals as n − k.']],
  practice: [[1673, 'Find the Most Competitive Subsequence', 'find-the-most-competitive-subsequence', 'Medium'], [321, 'Create Maximum Number', 'create-maximum-number', 'Hard'], [2030, 'Smallest K-Length Subsequence With Occurrences of a Letter', 'smallest-k-length-subsequence-with-occurrences-of-a-letter', 'Hard']],
},
{
  id: 'only-if-it-returns', emoji: '🪃', name: 'Throw out only what returns', group: 'Settle with the top',
  signal: 'Smallest result, but every kind must stay', lc: [316, 'Remove Duplicate Letters', 'remove-duplicate-letters', 'Medium'],
  idea: ['Again you want the smallest result, and again larger letters in front get thrown out. But now each letter **must appear once**. So you can’t throw away a letter that never comes back.',
    'Prepare for that: note the **last position** of each letter. If the top is larger **and** still comes later, throw it out. You’ll pick it up again at a better spot.',
    'One more rule: if a letter is already on the stack, skip it. Its place there is as good as it gets.'],
  push: 'Letters that aren’t on the stack yet.', pop: 'While the top is larger and comes again later.', why: 'You only let go of what you’re certain to see again.', cost: 'O(n) time. The stack never has more than 26 letters.',
  problem: 'Remove repeated letters so that each appears once and the result is the smallest in alphabetical order. Here: `s = "bcabdbc"`.',
  trap: 'Check “already on the stack” **first**. Otherwise a repeated letter throws out others for no reason.',
  code: `def removeDuplicateLetters(s):
    last_index = {letter: i for i, letter in enumerate(s)}¤init
    stack = []¤init
    for i, letter in enumerate(s):
        if letter in stack:
            continue¤skip
        while (stack and stack[-1] > letter
               and last_index[stack[-1]] > i):
            stack.pop()¤throw
        stack.append(letter)¤keep
    return "".join(stack)¤done`, jump: 'Next letter ⏭',
  run(add) {
    const s = [...'bcabdbc'], last = {}, st = []; s.forEach((c, i) => last[c] = i);
    const m = () => pile('Letters we keep, and where they come last', st.map(c => [c, 'last ' + last[c]]));
    const view = i => row(s, { names: range(0, 6), cls: x => x === i ? 'now' : x < i ? 'dim' : '', ptr: { i } });
    add('init', `Note where each letter comes last: ${Object.entries(last).map(([c, i]) => `${c} at ${i}`).sort().join(', ')}.`, view(-1), m());
    s.forEach((c, i) => {
      if (st.includes(c)) { add('skip', `**${c}** is already on the stack. Skip it.`, view(i), m(), { g: 1 }); return; }
      let g = { g: 1 };
      while (st.length && st.at(-1) > c && last[st.at(-1)] > i) { const t = st.pop(); add('throw', `${t} is larger than ${c}, and it comes again at ${last[t]}. **Throw it out** for now.`, view(i), m(), g); g = {}; }
      const t = st.at(-1); st.push(c); add('keep', `${t === undefined ? '' : t > c ? `${t} is larger, but it **never comes back**, so it must stay. ` : `${t} is smaller, so it stays. `}Push ${c}.`, view(i), m(), g);
    });
    add('done', `The result is **${st.join('')}**. 🎉`, view(7), m(), { win: 1 });
    return st.join('');
  }, expect: 'abdc',
  quiz: [['The top is d, the next letter is b, and d doesn’t come again. What happens?', ['b lands on top of d', 'd is thrown out', 'b is skipped'], 0, 'The d can’t be replaced, so it stays. The result isn’t perfectly sorted, but it’s the best possible.'],
    ['Why is `letter in stack` fast enough here?', ['Python sorts the stack in the background', 'The stack is always empty at that point', 'The stack has at most 26 letters'], 2, 'That’s a fixed limit. With many possible values, you’d keep a set next to the stack.']],
  practice: [[1081, 'Smallest Subsequence of Distinct Characters', 'smallest-subsequence-of-distinct-characters', 'Medium'], [2434, 'Using a Robot to Print the Lexicographically Smallest String', 'using-a-robot-to-print-the-lexicographically-smallest-string', 'Medium'], [2375, 'Construct Smallest Number From DI String', 'construct-smallest-number-from-di-string', 'Medium']],
},
// ------------------------------------------------------------------ monotonic
{
  id: 'go-around-twice', emoji: '🔁', name: 'Go around twice', group: 'Monotonic stacks',
  signal: 'The next larger item, but in a circle', lc: [503, 'Next Greater Element II', 'next-greater-element-ii', 'Medium'],
  idea: ['You know this from Daily Temperatures: everyone on the stack is **waiting for someone larger**. When a larger number arrives, it answers everybody smaller, and they leave.',
    'In a circle, the search continues at the front. So simply **walk around twice**. The second round doesn’t bring new people who wait. It only answers those who are still waiting.',
    'You don’t have to copy the array: `i % n` brings you back to the start. And whoever is still on the stack after two rounds is the largest and gets −1.'],
  push: 'Indexes that are waiting for a larger number, in round one.', pop: 'When a larger number arrives.', why: 'After two rounds, each number has seen every other number once, in the right order.', cost: 'O(n) time and space.',
  problem: 'The array is a circle. For each number, return the next larger one, or −1. Here: `nums = [3,1,2,5,4]`.',
  trap: 'Push only in the **first** round. Otherwise numbers wait twice, and the stack grows for nothing.',
  code: `def nextGreaterElements(nums):
    n, stack = len(nums), []¤init
    answer = [-1] * n¤init
    for i in range(2 * n):
        num = nums[i % n]¤look
        while stack and nums[stack[-1]] < num:
            answer[stack.pop()] = num¤pop
        if i < n:
            stack.append(i)¤push
    return answer¤done`, jump: 'Next number ⏭',
  run(add) {
    const a = [3, 1, 2, 5, 4], n = 5, st = [], ans = Array(n).fill('');
    const m = () => pile('Waiting for someone larger', st.map(i => [a[i], 'at ' + i]));
    const view = i => row(a, { label: i < 0 || i >= 2 * n ? 'nums' : i < n ? 'nums, round 1' : 'nums, round 2', names: range(0, 4), cls: x => x === i % n && i < 2 * n ? 'now' : st.includes(x) ? 'a' : '' }) + row(ans, { label: 'Next larger', cls: x => ans[x] === '' ? 'ghost' : 'hit' });
    add('init', 'Nobody has an answer yet. Blue numbers will be the ones that are waiting.', view(-1), m());
    for (let i = 0; i < 2 * n; i++) {
      const x = a[i % n]; let g = { g: 1 };
      while (st.length && a[st.at(-1)] < x) { const j = st.pop(); ans[j] = x; add('pop', `**${x}** is larger than ${a[j]}. So ${a[j]} has its answer and leaves.`, view(i), m(), g); g = {}; }
      if (i < n) { st.push(i); add('push', `${x} waits for someone larger.`, view(i), m(), g); }
      else if (g.g) add('look', `Round two: ${x} comes by again, but it isn’t larger than ${a[st.at(-1)]}.`, view(i), m(), g);
    }
    const out = ans.map(x => x === '' ? -1 : x); ans.forEach((x, i) => { if (x === '') ans[i] = '−1'; }); add('done', `Only **5** is still waiting. Nobody is larger, so it gets −1. 🎉`, view(10), m(), { win: 1 });
    return out;
  }, expect: [5, 2, 5, -1, 5],
  quiz: [['What does the stack look like from bottom to top?', ['In no particular order', 'From smaller to larger', 'From larger to smaller'], 2, 'If a larger number had come after a smaller one, the smaller one would already be gone.'],
    ['What do you change to find the next **smaller** number?', ['Turn the comparison around', 'Walk from right to left', 'Use a queue instead'], 0, 'With `>` in place of `<`, everyone waits for someone smaller. That’s the only change.']],
  practice: [[496, 'Next Greater Element I', 'next-greater-element-i', 'Easy'], [1019, 'Next Greater Node In Linked List', 'next-greater-node-in-linked-list', 'Medium'], [556, 'Next Greater Element III', 'next-greater-element-iii', 'Medium']],
},
{
  id: 'swallow-the-smaller', emoji: '🐍', name: 'Swallow the smaller ones', group: 'Monotonic stacks',
  signal: 'How far back does something reach? Data arrives live', lc: [901, 'Online Stock Span', 'online-stock-span', 'Medium'],
  idea: ['Today’s price asks: how many days in a row, up to today, were at most as high as me? Going back day by day would be slow.',
    'But each earlier day already did that work. If yesterday reached back 4 days, and today is higher, then today covers yesterday **and those 4 days** in a single jump. So you swallow it whole: pop it and take over its span.',
    'Will anyone ever need yesterday again? No. Any future price high enough for yesterday has to deal with today first, and today already includes it.'],
  push: 'Each price with its span.', pop: 'While the top is at most today’s price.', why: 'Swallowed days live on inside the span of the one that swallowed them.', cost: 'O(1) per call on average. Each day is swallowed at most once.',
  problem: 'Prices arrive one by one. For each, return how many days in a row, including today, the price was at most today’s. Here: `7, 3, 4, 2, 6, 8`.',
  trap: 'Use `<=`, not `<`. An equal price counts toward the span.',
  code: `class StockSpanner:
    def __init__(self):
        self.stack = []¤init

    def next(self, price):
        span = 1¤come
        while self.stack and self.stack[-1][0] <= price:
            span += self.stack.pop()[1]¤eat
        self.stack.append((price, span))¤push
        return span¤push`, jump: 'Next day ⏭',
  run(add) {
    const a = [7, 3, 4, 2, 6, 8], st = [], out = [];
    const m = () => pile('Prices and their spans', st.map(([p, s]) => [p, 'span ' + s]));
    const view = (i, s = 0) => hills(a, x => x === i ? 'now' : x > i ? 'later' : x > i - s ? 'a' : '', {}, 13) + row(pad(out, 6), { label: 'Spans', cls: x => x < out.length ? 'hit' : 'ghost' });
    add('init', 'No prices yet. Faded bars are still in the future.', view(-1), m());
    a.forEach((p, i) => {
      let s = 1; add('come', `Today’s price is **${p}**. It covers at least today, so its span starts at 1.`, view(i, 1), m(), { g: 1 });
      while (st.length && st.at(-1)[0] <= p) { const [q, t] = st.pop(); s += t; add('eat', `${q} is at most ${p}. Swallow it with its span of ${t}: now **${s}**.`, view(i, s), m()); }
      st.push([p, s]); out.push(s); add('push', `${st.length > 1 ? `${st.at(-2)[0]} is higher, so stop there.` : 'Nobody higher is left.'} The span is **${s}**.`, view(i, s), m());
    });
    add('push', `The spans are **${out.join(', ')}**. 🎉`, view(5), m(), { win: 1 });
    return out;
  }, expect: [1, 1, 2, 1, 4, 6],
  quiz: [['The stack holds (9, span 1) and (5, span 3). Now 6 arrives. What’s its span?', ['2', '4', '5'], 1, 'It swallows the 5 with 3 days and adds itself. The 9 stops it.'],
    ['A single call may pop 1,000 items. Why is it still O(1) on average?', ['Because Python pops are very fast', 'Because the prices are usually sorted', 'Because each price is popped only once, ever'], 2, 'A long call can only happen after many short ones that pushed all those prices.']],
  practice: [[1944, 'Number of Visible People in a Queue', 'number-of-visible-people-in-a-queue', 'Hard'], [1475, 'Final Prices With a Special Discount in a Shop', 'final-prices-with-a-special-discount-in-a-shop', 'Easy'], [2289, 'Steps to Make Array Non-decreasing', 'steps-to-make-array-non-decreasing', 'Medium']],
},
{
  id: 'last-one-thrown-out', emoji: '🕵️', name: 'Remember the last one popped', group: 'Monotonic stacks',
  signal: 'A pattern of three: low, high, middle', lc: [456, '132 Pattern', '132-pattern', 'Medium'],
  idea: ['We’re looking for three numbers in this order: **low, high, middle**. The middle one comes last, so start from the **right**. Then you’ve already seen the possible middles.',
    'When a number pops smaller ones, it becomes their “high”. And each popped number is a proven middle: there’s someone larger to its left. Remember the **largest** one popped, since that makes it easiest to find a low.',
    'Now a single comparison is enough: is the current number smaller than the best middle? Then you have all three.'],
  push: 'Numbers that could still become a middle.', pop: 'When a larger number arrives from the left.', why: 'The items come off in rising order, so the last one popped is the best middle.', cost: 'O(n) time and space.',
  problem: 'Are there three numbers, in this order, where the first is the smallest and the second is the largest? Here: `nums = [2,7,4,5,6]`.',
  trap: 'Check for the low number **before** you pop. The current number can’t be low and high at the same time.',
  code: `def find132pattern(nums):
    stack, middle = [], float("-inf")¤init
    for num in reversed(nums):
        if num < middle:
            return True¤done
        while stack and stack[-1] < num:
            middle = stack.pop()¤pop
        stack.append(num)¤push
    return False`, jump: 'Next number ⏭',
  run(add) {
    const a = [2, 7, 4, 5, 6], st = []; let mid = -Infinity, hi = -1;
    const m = () => pile('Possible middles', st);
    const view = (i, w) => hills(a, x => w && (x === 0 || x === 1 || x === 4) ? 'win' : x === i ? 'now' : x > i ? st.includes(a[x]) ? 'a' : '' : 'later', { x: i }, 14) + facts({ 'Best middle': mid === -Infinity ? 'none yet' : mid });
    add('init', 'Go from right to left. We have no proven middle yet.', view(5), m());
    for (let i = 4; i >= 0; i--) {
      const x = a[i];
      if (x < mid) { add('done', `**${x}** is smaller than the best middle, ${mid}. So ${x}, 7, ${mid} is the pattern: **true**. 🎉`, view(i, 1), m(), { win: 1 }); return true; }
      let g = { g: 1 };
      while (st.length && st.at(-1) < x) { mid = st.pop(); add('pop', `${x} is larger than ${mid} and stands to its left. So **${mid} is a proven middle**.`, view(i), m(), g); g = {}; }
      st.push(x); add('push', `${x} ${st.length > 1 ? `isn’t larger than ${st.at(-2)}, so nothing is popped. It` : g.g ? 'is the first one. It' : ''} goes on the stack.`.replace('  ', ' '), view(i), m(), g);
    }
    return false;
  }, expect: true,
  quiz: [['Why do you want the **largest** possible middle?', ['Then more numbers count as low', 'Then the high one is found sooner', 'Then the stack stays smaller'], 0, 'The low number only has to be smaller than the middle. A larger middle makes that easier.'],
    ['Why go from right to left?', ['The largest numbers are on the right', 'It uses less memory than going left to right', 'You know the possible middles before you need them'], 2, 'When you reach a possible low, both others are to its right. So they’ve already been checked.']],
  practice: [[255, 'Verify Preorder Sequence in Binary Search Tree', 'verify-preorder-sequence-in-binary-search-tree', 'Medium', 1], [2454, 'Next Greater Element IV', 'next-greater-element-iv', 'Hard'], [1762, 'Buildings With an Ocean View', 'buildings-with-an-ocean-view', 'Medium', 1]],
},
{
  id: 'count-the-kingdom', emoji: '🏰', name: 'How far does each one rule?', group: 'Monotonic stacks',
  signal: 'Add up the minimum (or maximum) of all subarrays', lc: [907, 'Sum of Subarray Minimums', 'sum-of-subarray-minimums', 'Medium'],
  idea: ['There are far too many subarrays to visit. So turn the question around: for **each number**, in how many subarrays is it the smallest?',
    'It rules as far as it can go left and right without meeting anything smaller. If there are L possible starts and R possible ends, it’s the minimum in **L × R** subarrays, and it adds its value that many times.',
    'And the stack gives you both borders at the moment of the pop. The number that pops you is the first smaller one on the **right**. The one below you on the stack is the first smaller one on the **left**.'],
  push: 'Indexes, with rising values.', pop: 'When a smaller number arrives.', why: 'Every subarray is counted once, at its smallest number.', cost: 'O(n) time and space.',
  problem: 'Add up the smallest number of every subarray. Here: `arr = [2,4,3,1]`.',
  trap: 'With equal numbers, only one of them may count as the smallest. Use `>` on one side and `>=` on the other. The stack does it for you if you pop only for **strictly** smaller numbers.',
  code: `def sumSubarrayMins(arr):
    stack, total = [], 0¤init
    for right, num in enumerate(arr + [0]):
        while stack and arr[stack[-1]] > num:
            middle = stack.pop()¤pop
            left = stack[-1] if stack else -1¤pop
            starts = middle - left¤pop
            ends = right - middle¤pop
            total += arr[middle] * starts * ends¤pop
        stack.append(right)¤push
    return total % (10 ** 9 + 7)¤done`, jump: 'Next number ⏭',
  run(add) {
    const a = [2, 4, 3, 1], b = [...a, 0], st = []; let t = 0;
    const m = () => pile('Waiting for someone smaller', st.map(i => [b[i], 'at ' + i]));
    const view = (i, l = 9, r = -1, c) => hills(b, x => x === c ? 'now' : x > l && x < r ? 'a' : '', { x: i }, 24) + facts({ Total: t });
    add('init', 'We add a 0 at the end. It’s smaller than everything, so it clears the stack.', view(-1), m());
    b.forEach((x, i) => {
      let g = { g: 1 };
      while (st.length && b[st.at(-1)] > x) { const k = st.pop(), l = st.length ? st.at(-1) : -1, L = k - l, R = i - k; t += a[k] * L * R;
        add('pop', `**${a[k]}** meets something smaller. It has ${s1(L, 'start')} and ${s1(R, 'end')}, so it rules ${L * R} subarray${L * R > 1 ? 's' : ''}: ${a[k]} × ${L} × ${R} = **${a[k] * L * R}**.`, view(i, l, i, k), m(), g); g = {}; }
      st.push(i); if (i < 4) add('push', `${x} goes on the stack${st.length > 1 ? `, on top of the smaller ${b[st.at(-2)]}` : ''}.`, view(i), m(), g);
    });
    st.length = 0; add('done', `The total is **${t}**. 🎉`, view(-1), m(), { win: 1 });
    return t;
  }, expect: 20,
  quiz: [['A number has 3 possible starts and 4 possible ends. In how many subarrays is it the minimum?', ['7', '12', '6'], 1, 'Each start goes with each end: 3 × 4.'],
    ['How do you get the sum of (max − min) over all subarrays (LC 2104)?', ['Multiply the largest by the smallest number', 'Run one stack that tracks both at once', 'Sum of all maximums minus sum of all minimums'], 2, 'You can split the sum. So it’s the same code twice, once with the comparison turned around.']],
  practice: [[2104, 'Sum of Subarray Ranges', 'sum-of-subarray-ranges', 'Medium'], [1856, 'Maximum Subarray Min-Product', 'maximum-subarray-min-product', 'Medium'], [2281, 'Sum of Total Strength of Wizards', 'sum-of-total-strength-of-wizards', 'Hard']],
},
{
  id: 'widest-pair', emoji: '🌉', name: 'Keep only useful starts', group: 'Monotonic stacks',
  signal: 'The widest pair where the left is not larger', lc: [962, 'Maximum Width Ramp', 'maximum-width-ramp', 'Medium'],
  idea: ['You’re looking for two positions as far apart as possible, with the left number at most as large as the right. Which positions make sense as a **start**?',
    'If an earlier number is already smaller or equal, starting later is pointless. So only **new lows** are useful starts. Put those on the stack, and ignore the rest.',
    'Then come **from the right**. For each end, pop all starts that work. Popping is fine, because any later match for that start would be with an end further left, and so it would be narrower.'],
  push: 'Only numbers smaller than all before them.', pop: 'When an end is large enough for the top.', why: 'Ends come from far right to left, so a start’s first match is its widest.', cost: 'O(n) time and space.',
  problem: 'Find positions i < j with `nums[i] <= nums[j]` and return the largest `j - i`, or 0. Here: `nums = [5,2,1,8,6,3,4]`.',
  trap: 'This stack is filled completely **first** and only then emptied. If you pop while you fill it, you lose starts that you still need.',
  code: `def maxWidthRamp(nums):
    stack, best = [], 0¤init
    for left, num in enumerate(nums):¤skip
        if not stack or num < nums[stack[-1]]:
            stack.append(left)¤start
    for right in range(len(nums) - 1, -1, -1):¤end
        while stack and nums[stack[-1]] <= nums[right]:
            best = max(best, right - stack.pop())¤pop
    return best¤done`, jump: 'Next position ⏭',
  run(add) {
    const a = [5, 2, 1, 8, 6, 3, 4], st = []; let best = 0, at;
    const m = () => pile('Useful starts', st.map(i => [a[i], 'at ' + i]));
    const view = (p, s, c) => hills(a, x => x === s ? 'win' : x === p ? c || 'now' : st.includes(x) ? 'a' : '', { j: c === 0 ? -1 : p }, 15) + facts({ Widest: best });
    add('init', 'First, collect the useful starts from left to right.', view(-1), m());
    a.forEach((x, i) => { if (!st.length || x < a[st.at(-1)]) { st.push(i); add('start', `**${x}** is a new low, so it’s a useful start.`, view(i), m(), { g: 1 }); } else add('skip', `${x} isn’t lower than ${a[st.at(-1)]}, which comes earlier. As a start, it’s useless.`, view(i), m(), { g: 1 }); });
    for (let j = 6; j >= 0 && st.length; j--) {
      let any = 0;
      while (st.length && a[st.at(-1)] <= a[j]) { const i = st.pop(), w = j - i, more = w > best; if (more) { best = w; at = [i, j]; } add('pop', `The end is ${a[j]} at ${j}, and the start ${a[i]} at ${i} works. The width is **${w}**${more ? ', a new best' : ''}.`, view(j, i), m(), any ? {} : { g: 1 }); any = 1; }
      if (!any) add('end', `The end is ${a[j]} at ${j}. That’s too small for the start ${a[st.at(-1)]}.`, view(j), m(), { g: 1 });
    }
    add('done', `The stack is empty. The widest pair is ${a[at[0]]} and ${a[at[1]]}, with width **${best}**. 🎉`, view(at[1], at[0], 'win'), m(), { win: 1 });
    return best;
  }, expect: 5,
  quiz: [['`nums = [5,6,3,4,3]`. Which starts end up on the stack?', ['5 and 3', '5, 3 and 3', '5, 6 and 4'], 0, 'Only new lows count. The second 3 isn’t lower than the first.'],
    ['Why must the ends come from the right?', ['The largest numbers stand on the right', 'The stack was filled from the left', 'So the first match for each start is its widest'], 2, 'That’s why you can pop a start right after its first match.']],
  practice: [[1124, 'Longest Well-Performing Interval', 'longest-well-performing-interval', 'Medium'], [2863, 'Maximum Length of Semi-Decreasing Subarrays', 'maximum-length-of-semi-decreasing-subarrays', 'Medium', 1], [581, 'Shortest Unsorted Continuous Subarray', 'shortest-unsorted-continuous-subarray', 'Medium']],
},
{
  id: 'row-by-row', emoji: '🏙️', name: 'Turn a grid into bars', group: 'Monotonic stacks',
  signal: 'The largest rectangle of 1s in a grid', lc: [85, 'Maximal Rectangle', 'maximal-rectangle', 'Hard'],
  idea: ['You can already find the largest rectangle under bars (LC 84). And a grid is just **many bar charts**, one for each row.',
    'Stand on a row and look up. In each column, count how many 1s are stacked without a gap. That’s the height of its bar. A 0 at your feet means height 0.',
    'You don’t have to count again for every row. A 1 makes the bar one taller, and a 0 resets it. Then run the bar chart solution on each row, and keep the best.'],
  push: 'Columns, with rising heights.', pop: 'When a lower bar arrives.', why: 'Every rectangle has a bottom row, and it’s found when you stand on that row.', cost: 'O(rows × columns) time.',
  problem: 'Return the area of the largest rectangle that contains only 1s. Here: a 3 × 4 grid.',
  trap: 'Add a bar of height 0 at the end. It forces every bar off the stack, so none is forgotten.',
  code: `def maximalRectangle(matrix):
    heights, best = [0] * (len(matrix[0]) + 1), 0¤init
    for row in matrix:
        for col, cell in enumerate(row):
            if cell == "1":¤row
                heights[col] += 1¤row
            else:¤row
                heights[col] = 0¤row
        stack = []¤row
        for right, height in enumerate(heights):
            while stack and heights[stack[-1]] > height:
                tall = heights[stack.pop()]¤pop
                left = stack[-1] if stack else -1¤pop
                width = right - left - 1¤pop
                best = max(best, tall * width)¤pop
            stack.append(right)
    return best¤done`, jump: 'Next row ⏭',
  run(add) {
    const G = [[1, 0, 1, 1], [1, 1, 1, 1], [0, 1, 1, 1]], h = [0, 0, 0, 0, 0]; let st = [], best = 0, at;
    const m = () => pile('Columns, by height', st.map(i => ['height ' + h[i], 'col ' + i]));
    const view = (r, b) => grid(G, (i, j) => b && i > b[0] - b[1] && i <= b[0] && j >= b[2] && j <= b[3] ? 'hit' : i > r ? 'dim' : G[i][j] ? 'a' : '', 60) + row(h.slice(0, 4), { label: 'Bar heights, seen from this row', cls: j => b && j >= b[2] && j <= b[3] ? 'hit' : '' }) + facts({ Best: best });
    add('init', 'All heights start at 0. We’ll go down row by row.', view(-1), m());
    G.forEach((R, r) => {
      R.forEach((x, c) => h[c] = x ? h[c] + 1 : 0); st = [];
      add('row', `Row ${r}: a 1 makes the bar one taller, and a 0 resets it. The heights are **${h.slice(0, 4).join(', ')}**.`, view(r), m(), { g: 1 });
      h.forEach((x, i) => { while (st.length && h[st.at(-1)] > x) { const t = h[st.pop()], l = st.length ? st.at(-1) : -1, w = i - l - 1, more = t * w > best; if (more) { best = t * w; at = [r, t, l + 1, i - 1]; }
        add('pop', `The next bar is lower (${x}), so a bar of height ${t} ends. Height ${t} × width ${w} = **${t * w}**${more ? ', a new best' : ''}.`, view(r, [r, t, l + 1, i - 1]), m()); } st.push(i); });
    });
    st = []; add('done', `The largest rectangle has area **${best}**. 🎉`, view(2, at), m(), { win: 1 });
    return best;
  }, expect: 6,
  quiz: [['The column reads 1, 1, 0, 1 from top to bottom. How tall is its bar in the last row?', ['1', '2', '3'], 0, 'The 0 resets it. Only 1s without a gap count.'],
    ['How do you count **all** rectangles of 1s (LC 1504), not just the largest?', ['Count the 1s and square the result', 'For each cell, count the ones that end there', 'Run the same code and divide by two'], 1, 'With each cell as the bottom right corner, the bars tell you how many fit. The stack speeds that up.']],
  practice: [[1504, 'Count Submatrices With All Ones', 'count-submatrices-with-all-ones', 'Medium'], [1727, 'Largest Submatrix With Rearrangements', 'largest-submatrix-with-rearrangements', 'Medium'], [221, 'Maximal Square', 'maximal-square', 'Medium']],
},
{
  id: 'jump-to-the-smaller', emoji: '⛰️', name: 'Build on an earlier answer', group: 'Monotonic stacks',
  signal: 'Each answer builds on the last smaller item', lc: [2866, 'Beautiful Towers II', 'beautiful-towers-ii', 'Medium'],
  idea: ['You’re building a mountain of towers. To the left of the peak, heights may never fall. So a low tower at i **pushes down** all higher ones before it, back to the first one that’s low enough.',
    'Up to that one, you already know the best answer. So take it, and add a flat piece: the height times the distance to that tower. The stack finds that tower for you.',
    'That solves the left side for every peak. For the right side, do the same on the **reversed** array. Then try each peak, and add the two halves.'],
  push: 'Towers, with rising heights.', pop: 'When a lower tower arrives.', why: 'Behind the last lower tower, nothing changes. In between, everything has the same height.', cost: 'O(n) time and space.',
  problem: 'Each tower has a maximum height. Choose heights that rise to a peak and then fall (equal is fine), with the largest possible sum. Here: `tops = [4,2,5,3,3]`.',
  trap: 'The peak is in **both** halves. Subtract its height once.',
  code: `def maximumSumOfHeights(tops):
    def sums_up_to(heights):
        stack, sums = [], []¤start
        for i, height in enumerate(heights):
            while stack and heights[stack[-1]] > height:
                stack.pop()¤pop
            before = stack[-1] if stack else -1¤sum
            own = height * (i - before)¤sum
            sums.append(own + (sums[before] if stack else 0))¤sum
            stack.append(i)¤sum
        return sums
    left = sums_up_to(tops)¤done
    right = sums_up_to(tops[::-1])[::-1]¤done
    sides = zip(left, right, tops)¤done
    return max(up + down - top for up, down, top in sides)¤done`, jump: 'Next tower ⏭',
  run(add) {
    const a = [4, 2, 5, 3, 3], n = 5, S = [[], []]; let st = [], rev = 0;
    const real = i => rev ? n - 1 - i : i, h = i => a[real(i)];
    const m = () => pile('Towers that still matter', st.map(i => [h(i), 'at ' + real(i)]));
    const out = k => pad(S[k].map(num), n);
    const sums = () => row([...pad(S[0], n)], { label: 'Best sum with the peak here, left side', cls: x => S[0][x] === undefined ? 'ghost' : 'g0' }) + row(rev ? [...pad(S[1], n)].reverse() : out(1), { label: 'and right side', cls: x => S[1][rev ? n - 1 - x : x] === undefined ? 'ghost' : 'g1' });
    const view = i => { const c = a.map((v, x) => { const k = real(x); return i < 0 || k > i ? v : Math.min(...range(k, i).map(h)); }); return hills(c, x => i < 0 ? '' : real(x) === i ? 'now' : real(x) < i ? 'a' : 'later', {}, 13) + sums(); };
    for (rev = 0; rev < 2; rev++) {
      st = []; add('start', rev ? 'Now the same from the **right**.' : 'First, every tower as a peak, looking only to the **left**.', view(-1), m(), { g: 1 });
      for (let i = 0; i < n; i++) {
        let g = { g: 1 }; const p = [];
        while (st.length && h(st.at(-1)) > h(i)) p.push(h(st.pop()));
        if (p.length) { add('pop', `**${h(i)}** is lower than ${p.join(' and ')}. ${p.length > 1 ? 'They have' : 'It has'} to come down to ${h(i)}.`, view(i), m(), g); g = {}; }
        const b = st.length ? st.at(-1) : -1, d = i - b, o = st.length ? S[rev][b] : 0; S[rev].push(o + h(i) * d); st.push(i);
        add('sum', `${o ? `Take the answer ${o} from tower ${real(b)}, and add` : 'No lower tower before it, so take'} ${h(i)} × ${d}: **${o + h(i) * d}**.`, view(i), m(), g);
      }
    }
    rev = 1; st = []; const R = [...S[1]].reverse(), T = a.map((x, i) => S[0][i] + R[i] - x), best = Math.max(...T), k = T.indexOf(best);
    const c = a.map((_, x) => Math.min(...(x <= k ? range(x, k) : range(k, x)).map(q => a[q])));
    add('done', `The best peak is tower ${k}: ${S[0][k]} + ${R[k]} − ${a[k]} = **${best}**. 🎉`, hills(c, x => x === k ? 'now' : 'win', {}, 13) + sums(), m(), { win: 1 });
    return best;
  }, expect: 15,
  quiz: [['Tower i has height 3, and the last lower one is 4 positions earlier with answer 10. What’s the answer for i?', ['13', '22', '30'], 1, '10 + 3 × 4. All four towers in between, including i, have height 3.'],
    ['Why run the function on the reversed array?', ['The right side is a left side in a mirror', 'It sorts the towers from high to low', 'The first pass may contain mistakes'], 0, 'So you write the logic only once. Afterward, turn the result around again.']],
  practice: [[2865, 'Beautiful Towers I', 'beautiful-towers-i', 'Medium'], [1130, 'Minimum Cost Tree From Leaf Values', 'minimum-cost-tree-from-leaf-values', 'Medium'], [1335, 'Minimum Difficulty of a Job Schedule', 'minimum-difficulty-of-a-job-schedule', 'Hard']],
},
// ------------------------------------------------------------------ build your own
{
  id: 'stack-of-stacks', emoji: '🥞', name: 'One stack for each level', group: 'Build your own',
  signal: 'Always remove the most frequent, then the most recent', lc: [895, 'Maximum Frequency Stack', 'maximum-frequency-stack', 'Hard'],
  idea: ['Two wishes at once: the **most frequent** item, and among equals the **most recent**. Sorting after each step would be slow.',
    'So give each frequency its own stack. When a 4 arrives for the third time, it goes onto stack number 3. Its older copies **stay** on stacks 1 and 2.',
    'Then a pop is easy: take the top of the **highest** stack. The top is the most recent one there. And the copies below are already in the right place for the next time.'],
  push: 'Onto the stack for its new count.', pop: 'From the highest stack that isn’t empty.', why: 'Stack k holds the items in the order in which they reached count k.', cost: 'O(1) for each push and pop.',
  problem: 'Build a stack whose `pop` removes the most frequent item. On a tie, it removes the one closest to the top. Here: push 4, 8, 4, 8, 4, 1, then pop four times.',
  trap: 'Don’t move an item from one level to the next. **Add** a copy. Otherwise the lower levels are empty when you need them.',
  code: `from collections import Counter

class FreqStack:
    def __init__(self):
        self.count, self.levels = Counter(), []¤init

    def push(self, val):
        self.count[val] += 1¤push
        if self.count[val] > len(self.levels):¤push
            self.levels.append([])¤push
        self.levels[self.count[val] - 1].append(val)¤push

    def pop(self):
        val = self.levels[-1].pop()¤pop
        self.count[val] -= 1¤pop
        if not self.levels[-1]:¤pop
            self.levels.pop()¤pop
        return val¤pop`, jump: 'Next step ⏭',
  run(add) {
    const c = {}, L = [], out = [];
    const m = () => panel('🔢', 'How often each number is inside', chips(Object.entries(c).filter(x => x[1])));
    const view = (lv, cl = 'now') => [2, 1, 0].map(k => row(pad(L[k] || [], 3), { label: `Level ${k + 1}`, cls: x => L[k]?.[x] === undefined ? 'ghost' : k === lv && x === L[k].length - 1 ? cl : 'a' })).join('') + facts({ Popped: out.length ? out.join(', ') : '–' });
    add('init', 'No levels yet. Level k will hold everything that has been pushed at least k times.', view(-1), m());
    for (const x of [4, 8, 4, 8, 4, 1]) { c[x] = (c[x] || 0) + 1; (L[c[x] - 1] ||= []).push(x); add('push', `Push **${x}**. It’s now in there ${c[x] === 1 ? 'once' : c[x] === 2 ? 'twice' : 'three times'}, so it goes on level **${c[x]}**.`, view(c[x] - 1), m(), { g: 1 }); }
    for (let i = 0; i < 4; i++) { const k = L.length, x = L[k - 1].pop(); if (!L[k - 1].length) L.pop(); c[x]--; out.push(x); add('pop', `The highest level is ${k}, and **${x}** is on top. Pop it.${L.length < k && L.length ? ` Level ${k} is empty now.` : ''}`, view(-1), m(), { g: 1 }); }
    add('pop', `The pops returned **${out.join(', ')}**. 🎉`, view(-1), m(), { win: 1 });
    return out;
  }, expect: [4, 8, 4, 1],
  quiz: [['You push 7 five times in a row. On how many levels is there a 7?', ['One, the highest', 'Two, first and last', 'Five'], 2, 'Every push adds a copy one level higher.'],
    ['How does Min Stack (LC 155) use a similar idea?', ['It stores the minimum so far with each item', 'It keeps all items sorted by size', 'It searches for the minimum on each call'], 0, 'Each item remembers what was true when it arrived. After a pop, that’s automatically right again.']],
  practice: [[716, 'Max Stack', 'max-stack', 'Hard', 1], [460, 'LFU Cache', 'lfu-cache', 'Hard'], [1172, 'Dinner Plate Stacks', 'dinner-plate-stacks', 'Hard']],
},
{
  id: 'pour-it-over', emoji: '🫗', name: 'Pour it over', group: 'Build your own',
  signal: 'A queue made of stacks', lc: [232, 'Implement Queue using Stacks', 'implement-queue-using-stacks', 'Easy'],
  idea: ['A stack gives you things in reverse order. Reverse them **twice**, and they’re in the original order. So use two stacks: an inbox and an outbox.',
    'New items go into the inbox. When someone wants the oldest one, and the outbox is empty, **pour everything over**. Now the oldest is on top.',
    'Pouring looks expensive. But each item is poured only once in its life. So on average, every operation costs just O(1).'],
  push: 'New items go onto the inbox.', pop: 'From the outbox. Refill it only when it’s empty.', why: 'The outbox always holds the oldest items, and the oldest of all is on top.', cost: 'O(1) per operation on average.',
  problem: 'Build a queue (first in, first out) using only stacks. Here: push 1, 2, 3, pop, push 4, then pop three times.',
  trap: 'Never pour while the outbox still has something in it. The newer items would land on top of the older ones.',
  code: `class MyQueue:
    def __init__(self):
        self.inbox, self.outbox = [], []¤init

    def push(self, val):
        self.inbox.append(val)¤push

    def peek(self):
        if not self.outbox:
            while self.inbox:¤pour
                self.outbox.append(self.inbox.pop())¤pour
        return self.outbox[-1]

    def pop(self):
        self.peek()
        return self.outbox.pop()¤pop

    def empty(self):
        return not self.inbox and not self.outbox`, jump: 'Next step ⏭',
  run(add) {
    const a = [], b = [], out = [];
    const m = () => panel('🎟️', 'Came out in this order', chips(out.map(x => [x])));
    const tower = (s, t, c) => `<div><p class="lab">${t}</p><div class="tower">${[2, 1, 0].map(k => `<div class="cell ${s[k] === undefined ? 'ghost' : c}">${s[k] ?? ''}</div>`).join('')}</div></div>`;
    const view = () => `<div class="towers">${tower(a, 'Inbox', 'a')}${tower(b, 'Outbox', 'b')}</div>`;
    add('init', 'Two empty stacks.', view(), m());
    for (const o of [1, 2, 3, 0, 4, 0, 0, 0]) {
      if (o) { a.push(o); add('push', `Push **${o}**. It goes onto the inbox${b.length ? ', no matter what’s in the outbox' : ''}.`, view(), m(), { g: 1 }); continue; }
      let g = { g: 1 };
      if (!b.length) { while (a.length) b.push(a.pop()); add('pour', `Pop. The outbox is empty, so **pour everything over**. Now the oldest, ${b.at(-1)}, is on top.`, view(), m(), g); g = {}; }
      const x = b.pop(); out.push(x); add('pop', `Take **${x}** from the top of the outbox.${g.g ? ' No pouring needed.' : ''}`, view(), m(), g);
    }
    add('pop', `They came out as **${out.join(', ')}**, in the order they went in. 🎉`, view(), m(), { win: 1 });
    return out;
  }, expect: [1, 2, 3, 4],
  quiz: [['The outbox holds 2 and 3, and you push 4 and then 5. How many items are poured on the next pop?', ['Four', 'Two', 'None'], 2, 'The outbox isn’t empty. The 4 and the 5 wait in the inbox until it is.'],
    ['How often is a single item moved, at most?', ['Once for every pop', 'Three times: in, over, out', 'As often as there are items'], 1, 'A fixed number of moves per item means O(1) on average.']],
  practice: [[225, 'Implement Stack using Queues', 'implement-stack-using-queues', 'Easy'], [1670, 'Design Front Middle Back Queue', 'design-front-middle-back-queue', 'Medium'], [641, 'Design Circular Deque', 'design-circular-deque', 'Medium']],
},
{
  id: 'leave-a-note', emoji: '📝', name: 'Leave a note for later', group: 'Build your own',
  signal: 'Change many items at once, but cheaply', lc: [1381, 'Design a Stack With Increment Operation', 'design-a-stack-with-increment-operation', 'Medium'],
  idea: ['Adding 10 to the bottom k items takes k steps if you do it right away. But who’s going to look at those items? **Nobody**, until they’re popped. So don’t change them. Leave a note.',
    'One note is enough: on the **highest** item it applies to. It means “add this to me and to everyone below me”.',
    'When you pop that item, add the note to it and **pass the note down** to the next one. That way, everyone gets it exactly when it matters.'],
  push: 'The item, with an empty note.', pop: 'Add the note to the item, and pass it down.', why: 'Items only leave from the top, so a note always reaches everyone it’s meant for.', cost: 'O(1) for every operation.',
  problem: 'Build a stack with `increment(k, val)`, which adds `val` to the bottom `k` items. Here: push 1, 2, 3, add 10 to the bottom 2, pop, push 4, add 100 to the bottom 5, then pop three times.',
  trap: 'If k is larger than the stack, the note goes to the **top** item. And when you pass a note down, **add** it to the one that’s already there.',
  code: `class CustomStack:
    def __init__(self, maxSize):
        self.size, self.stack, self.notes = maxSize, [], []¤init

    def push(self, value):
        if len(self.stack) < self.size:
            self.stack.append(value)¤push
            self.notes.append(0)¤push

    def pop(self):
        if not self.stack:
            return -1
        note = self.notes.pop()¤pop
        if self.notes:¤pop
            self.notes[-1] += note¤pop
        return self.stack.pop() + note¤pop

    def increment(self, k, extra):
        if self.stack:
            top = min(k, len(self.stack)) - 1¤note
            self.notes[top] += extra¤note`, jump: 'Next step ⏭',
  run(add) {
    const S = [], N = [], out = [];
    const m = () => panel('🎟️', 'What the pops returned', chips(out.map(x => [x])));
    const view = (h = -1, c = 'now') => row(pad(S, 3), { label: 'The stack, top on the right', cls: x => x >= S.length ? 'ghost' : 'a' }) + row(pad(N.map(x => x ? '+' + x : '·'), 3), { label: 'Notes: for this item and all below it', cls: x => x >= N.length ? 'ghost' : x === h ? c : N[x] ? 'g4' : '' });
    add('init', 'An empty stack, and an empty list of notes.', view(), m());
    const push = x => { S.push(x); N.push(0); add('push', `Push **${x}**, with an empty note.`, view(), m(), { g: 1 }); };
    const inc = (k, v) => { const i = Math.min(k, S.length) - 1; N[i] += v; add('note', `Add ${v} to the bottom ${k}${k > S.length ? `, but there are only ${S.length}. So` : '. Don’t touch them:'} leave one note, **+${v}** on ${k > S.length ? 'the top item' : `item ${S[i]}`}.`, view(i), m(), { g: 1 }); };
    const pop = () => { const n = N.pop(), x = S.pop(); if (N.length) N[N.length - 1] += n; out.push(x + n); add('pop', n ? `Pop ${x}. Its note says +${n}, so return **${x + n}**.${N.length ? ` Pass the +${n} down.` : ''}` : `Pop ${x}. It has no note, so return **${x}**.`, view(N.length - 1, n ? 'now' : ''), m(), { g: 1 }); };
    push(1); push(2); push(3); inc(2, 10); pop(); push(4); inc(5, 100); pop(); pop(); pop();
    add('pop', `The pops returned **${out.join(', ')}**, and no operation needed a loop. 🎉`, view(), m(), { win: 1 });
    return out;
  }, expect: [3, 104, 112, 111],
  quiz: [['The notes are 0, 5, 2 from bottom to top. You pop the top item. What are the notes now?', ['0, 5', '0, 7', '2, 7'], 1, 'The 2 is passed down and added to the 5.'],
    ['When does this trick **not** help?', ['When you must read items in the middle at any time', 'When the numbers you add are negative', 'When the stack has a maximum size'], 0, 'The true value of an item depends on all notes above it. Only the top is cheap to read.']],
  practice: [[1622, 'Fancy Sequence', 'fancy-sequence', 'Hard'], [1109, 'Corporate Flight Bookings', 'corporate-flight-bookings', 'Medium'], [1094, 'Car Pooling', 'car-pooling', 'Medium']],
},
];

// The seven NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[20, 'Valid Parentheses', 'valid-parentheses', 'Easy'], 'Push open brackets. Every closing one must match the top.'],
  [[155, 'Min Stack', 'min-stack', 'Medium'], 'Store the minimum so far with every item.'],
  [[150, 'Evaluate Reverse Polish Notation', 'evaluate-reverse-polish-notation', 'Medium'], 'Push numbers. An operator pops two and pushes the result.'],
  [[22, 'Generate Parentheses', 'generate-parentheses', 'Medium'], 'Add an open bracket while you have some left, and a closing one only if it has a partner.'],
  [[739, 'Daily Temperatures', 'daily-temperatures', 'Medium'], 'Colder days wait on the stack until a warmer one arrives.'],
  [[853, 'Car Fleet', 'car-fleet', 'Medium'], 'Go from the front car back. Whoever arrives later than the fleet ahead starts a new one.'],
  [[84, 'Largest Rectangle in Histogram', 'largest-rectangle-in-histogram', 'Hard'], 'A bar is finished when a lower one arrives. Its width is the gap between the two lower neighbors.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
