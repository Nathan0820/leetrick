// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ spans, facts }) => ({
  title: 'What are intervals?', test: 'covered([[6, 8], [1, 4], [3, 5]])', fig: 'Three meetings: 6 to 8, 1 to 4, and 3 to 5. How many hours is the room in use?', ask: 'An interval is a **start and an end**, like a meeting in your calendar.',
  what: ['As long as they’re in any order, you’d have to compare each one with all the others. If you **sort them by their start**, you only have to look at what came just before.', 'Two intervals overlap if **each one starts before the other one ends**. After sorting, only one question is left: does the next one start before the last one is over?'],
  ops: [['Sort by the start', 'intervals.sort()', 'O(n log n)'], ['Sort by the end', 'intervals.sort(key=lambda x: x[1])', 'O(n log n)'], ['Do a and b overlap?', 'a[0] < b[1] and b[0] < a[1]', 'O(1)'], ['Put two into one', '[min(starts), max(ends)]', 'O(1)']],
  use: ['Meetings, bookings, or ranges of numbers', 'You put together what overlaps', 'You count how many rooms you need', 'You want as many as possible without an overlap'],
  trap: 'Read carefully if [1, 3] and [3, 5] overlap. For meetings, mostly not. For merging, mostly yes. It decides between < and <=.',
  code: `def covered(intervals):
    intervals.sort()¤sort!
    total = end = 0¤sort
    for start, stop in intervals:
        if stop > end:¤add
            total += stop - max(start, end)¤add
            end = stop¤add
    return total¤done`,
  run(s) { const I = [[1, 4], [3, 5], [6, 8]]; let t = 0, e = 0; const v = (k, L = I) => [spans(L.map(([a, b], i) => [a, b, i < k ? 'dim' : i === k ? 'now' : 'a']), 0, 9), facts({ total: t, end: e })];
    s('sort', 'Sort them by their start', 'Now they come in the order in which they begin. We’ve counted nothing yet.', ...v(-1));
    t = 3; e = 4; s('add', 'The first one counts in full', 'From 1 to 4: that’s **3** hours. The room is in use until 4.', ...v(0));
    t = 4; e = 5; s('add', 'Only the new part counts', 'It starts at 3, but until **4** we’ve already counted. So only the hour from 4 to 5 is new.', ...v(1));
    t = 6; e = 8; s('add', 'There’s a gap before this one', 'It starts at 6, after the last end. So all **2** hours are new.', ...v(2));
    s('done', 'Six hours', 'We compared each one only with the **last end**, and never with all the others. 🎉', ...v(3)); return t; },
  tip: 'Sort first. Then you only need to remember the last end.',
  quiz: [['Why do we sort them by their start?', ['So that the longest one comes first', 'So that we only have to compare each one with the last end', 'So that they no longer overlap'], 1, 'Everything that starts earlier is already behind us.'], ['Do [1, 4] and [3, 5] overlap?', ['Yes, because 3 is before 4', 'No, because 1 is before 3', 'Only if you sort them'], 0, 'The second one starts at 3, before the first one ends at 4.']],
  first: [252, 56, 57] }))(KIT);
