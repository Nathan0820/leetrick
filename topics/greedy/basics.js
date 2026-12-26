// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ row, facts }) => ({
  title: 'What does greedy mean?', test: 'mostItems([4, 1, 3, 2], 7)', fig: 'You have 7 coins. How many things can you buy, at most?', ask: 'Greedy means: **always take what looks best right now**, and never change your mind.',
  what: ['That makes it short and fast. The hard part isn’t the code. It’s the question: **why is that never a mistake?**', 'Here’s the usual reason, and it’s called an exchange. Somebody has a better solution, but it doesn’t include the cheapest thing. Then swap one of their things for the cheapest one. It still fits, and it’s still the same number of things. So taking the cheapest one can’t hurt.'],
  ops: [['Put the best one first', 'nums.sort()', 'O(n log n)'], ['Keep only the best so far', 'best = max(best, x)', 'O(1)'], ['Walk through once', 'for x in nums:', 'O(n)'], ['Always get the best next one', 'heappop(heap)', 'O(log n)']],
  use: ['“The most” or “the fewest”, and there’s a clear best choice', 'After your choice, the rest is the same problem, only smaller', 'You can’t find an example where it goes wrong', 'n is too large for DP'],
  trap: 'Test it with a small example first. With coins of 1, 3 and 4, how do you pay 6? Greedy takes 4 + 1 + 1, but 3 + 3 is better. Then you need DP.',
  code: `def mostItems(prices, coins):
    prices.sort()¤sort!
    count = 0¤sort
    for price in prices:
        if price > coins:¤stop
            break¤stop
        coins -= price¤buy
        count += 1¤buy
    return count¤done`,
  run(s) { const P = [1, 2, 3, 4]; let c = 7, n = 0; const v = is => [row(P, { label: 'prices', is: { ...is, hit: i => i < n } }), facts({ coins: c, count: n })];
    s('sort', 'The cheapest one first', 'We sort the prices. Cheap things leave us the most coins for the others.', ...v({}));
    for (const p of [1, 2, 3]) { c -= p; n++; s('buy', `Buy the one for ${p}`, `Now you have **${n}** ${n > 1 ? 'things' : 'thing'}, and **${c}** ${c === 1 ? 'coin' : 'coins'} left.`, ...v({ now: n - 1 })); }
    s('stop', '4 is too much', 'You only have 1 coin. Everything after it costs just as much or more, so you can stop.', ...v({ bad: 3 }));
    s('done', 'Three things', 'If you’d bought the one for 4 first, you’d have only two. 🎉', ...v({})); return n; },
  tip: 'Before you trust it, look for an example where it goes wrong.',
  quiz: [['When may you use greedy?', ['When the best choice right now never spoils the rest', 'Whenever the list is sorted', 'Whenever you look for a maximum'], 0, 'You need a reason for that, like the exchange. Otherwise, use DP.'], ['You have coins of 1, 3 and 4, and you pay 6 with as few coins as possible. What does greedy do?', ['It finds 3 + 3', 'It takes 4 + 1 + 1, and that’s one coin too many', 'It doesn’t find any way'], 1, 'It takes the 4 first, and it can’t change its mind.']],
  first: [53, 55, 763] }))(KIT);
