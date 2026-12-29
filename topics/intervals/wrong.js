// The wrong ways: a mistake that sounds right, and what it costs. stories.js has the pictures, with the id lc-…/wrong.
// at: the step of the better way where the question comes up, and `ask`: the question. bug: the lines with the mistake. moved: 1 if this line only stands in another place.
// test: the example, gives: what the wrong code returns, right: the right answer. easy: an example where nobody notices the mistake. practice/wrongways.py runs both codes.
// steps: [headline, text]. ran and said: the lines that ran and the values, like in heads.js. The last steps go back, so no code runs there.
const WRONG = {
56: { at: 3, ask: 'What if we just take the new end?', small: 'Then a bar can get shorter',
  code: `def merge(intervals):
    result = []
    for start, end in sorted(intervals):
        if result and start <= result[-1][1]:
            result[-1][1] = end
        else:
            result.append([start, end])
    return result`, bug: 4, test: 'merge([[2, 4], [1, 9], [6, 8]])', gives: '[[1, 4], [6, 8]]', right: '[[1, 9]]', easy: ['merge([[1, 3], [2, 6], [8, 10], [15, 18]])', '[[1, 6], [8, 10], [15, 18]]'],
  eg: [[['intervals', '[[2, 4], [1, 9], [6, 8]]']], '[[1, 9]]', '[2, 4] and [6, 8] are both inside [1, 9].'],
  idea: ['Many people think: “They’re sorted. So the new interval comes later, and it also **ends later**.”', 'In the code, only the `max` is missing. It just takes the new end.'],
  head: 'Which end counts?', better: 'It always keeps the later end',
  tip: 'What if one thing is completely **inside** the other?',
  why: ['Sorting puts the **starts** in order. The **ends** can still be in any order.', 'So the next interval can end earlier than the last one. Then it lies completely inside.', '`max` keeps the **later** end. So a bar can grow, but never get shorter.'],
  spot: 'Try a big interval with a small one inside, like 1–9 and 2–4. With intervals, that’s always a good first test.',
  steps: [['Sort by the start', 'So far, everything is the same as in the better way.'], ['Start with the big one', 'The first bar goes from 1 to 9.'], ['The big bar gets shorter', 'The 2–4 ends at 4. The code takes this end, and **forgets the 9**.'], ['A hole that isn’t there', 'The bar is too short now. So the 6–8 looks like a new bar.'], ['Wrong answer: two bars', 'The time from 4 to 6 and from 8 to 9 is missing.'], ['Keep the later end', 'The 2–4 lies inside the 1–9. So it changes nothing.'], ['One bar is left', 'The 6–8 lies inside too. The answer is `[[1, 9]]`.']],
  ran: ['1,2|', '3,6|', '2,3,4|', '2,3,6|', '7|2', '|', '|'],
  said: [[], [['start', '', '1'], ['end', '', '9'], ['result', 0, ['[1, 9]']]], [['start', '1', '2'], ['end', '9', '4'], ['result[0][1]', '9', '4']], [['start', '2', '6'], ['end', '4', '8'], ['result', 0, ['[6, 8]']]], [['merge', '↩', '[[1, 4], [6, 8]]']], [], []] },
435: { at: 0, ask: 'What if we sort by the start?', small: 'Then one long interval can block the others',
  code: `def eraseOverlapIntervals(intervals):
    intervals.sort(key=lambda pair: pair[0])  # by the start?
    removed, last_end = 0, -inf
    for start, end in intervals:
        if start >= last_end:
            last_end = end
        else:
            removed += 1
    return removed`, bug: 1, test: 'eraseOverlapIntervals([[2, 4], [1, 9], [6, 8], [4, 6]])', gives: '3', right: '1', easy: ['eraseOverlapIntervals([[1, 2], [2, 3], [3, 4], [1, 3]])', '1'],
  eg: [[['intervals', '[[2, 4], [1, 9], [6, 8], [4, 6]]']], '1', 'Remove [1, 9]. Then [2, 4], [4, 6] and [6, 8] are left, and they don’t overlap.'],
  idea: ['Many people think: “With intervals, we always sort by the **start**. And whoever comes first may stay.”', 'In the code, only **one number** is different: `pair[0]` instead of `pair[1]`.'],
  head: 'Which one should stay?', better: 'The one that ends first may stay',
  tip: 'What does this choice leave for the **others**?',
  why: ['We want to keep as many as possible. So the best one is the one that leaves the **most room**.', 'What starts first can still take very **long**. Then it blocks everything after it.', 'What **ends** first leaves the most room for the others. That’s why we sort by the end.'],
  spot: 'Try one very long interval that starts first, and some short ones at the same time. That breaks many greedy ideas.',
  steps: [['Sort by the start', 'The long 1–9 starts first, so it’s on top now.'], ['Keep the long one', 'It comes first, so it stays. But it takes **all the time** until 9.'], ['The first short one goes', 'It overlaps with the 1–9, so the code removes it.'], ['The others go too', 'One long interval blocks **all three** short ones.'], ['Wrong answer: 3', 'The code removed 3. But it’s enough to remove **1**.'], ['Sort by the end', 'Now the short ones come first, and the long one is last.'], ['The short ones fit', 'Each one leaves enough room for the next. Only the long one has to go.']],
  ran: ['1,2|', '3,4,5|', '3,4,7|', '3,4,7|', '8|3', '|', '|'],
  said: [[['removed', '', '0'], ['last_end', '', '−inf']], [['start', '', '1'], ['end', '', '9'], ['last_end', '−inf', '9']], [['start', '1', '2'], ['end', '9', '4'], ['removed', '0', '1']], [['start', '2', '6'], ['end', '4', '8'], ['removed', '1', '3']], [['eraseOverlapIntervals', '↩', '3']], [], []] },
};
