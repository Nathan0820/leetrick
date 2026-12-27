// Handwritten notes. id: [code line to underline (from 0), figure caption, line to remember, emoji, the scribe's aside]
const NOTES = {
  'one-in-one-out': [11, 'The block of k, and the counts inside', 'k keys in k places = no repeats', '🪟', 'One guest in, one guest out. The innkeeper never recounts.'],
  'whats-left': [6, 'The cards, and the block left on the table', 'most for you = least on the table', '🃏', 'I took cards from both ends. The abbot took them all.'],
  'around-the-corner': [5, 'The circle, unrolled into a row', 'window size = number of 1s', '🎡', 'Round and round goes the mill, always % n.'],
  'word-by-word': [6, 'The string, cut into whole words', 'step by a whole word, once per offset', '🧱', 'Readthisslowly. That is why we invented spaces.'],
  'rolling-code': [3, 'The window, read as one binary number', 'shift, add, and % throws the old digit away', '🎰', 'Only 0s and 1s? I could have finished this book in a day.'],
  'two-baskets': [4, 'The trees, and the two baskets', 'grow every time, shrink only while it’s broken', '🧺', 'Two baskets, three kinds of fruit. I ate the problem.'],
  'never-shrink': [4, 'The window that never gets smaller', 'if instead of while: slide, don’t shrink', '🦺', 'My robe also never shrinks. It only grows.'],
  'look-outside': [7, 'The window, and the counts outside it', 'inside is free, only the outside must fit', '🔭', 'Inside the walls, do as you like. Outside, behave.'],
  'sort-then-slide': [6, 'The bars, and the space to fill above them', 'cost = target × length − sum', '🪜', 'Everyone stood on a stool until we were all the same height.'],
  'light-switches': [4, 'The numbers, as rows of switches', '& finds a clash, | adds, ^ takes out', '💡', 'No candle may burn in two windows. Fire rules.'],
  'fix-the-kinds': [4, 'The window, with the kinds decided in advance', 'can’t decide? fix one thing and loop over it', '🎨', 'Red ink only today. It makes the choices easier.'],
  'count-by-end': [9, 'All the good windows that end here', 'window length = number of good starts', '🧮', 'Each monk counts only himself. We were all counted.'],
  'count-by-start': [8, 'The starts that still work', 'at least? add left, not the length', '🚀', 'One step too far, and exactly there is the answer.'],
  'exactly-k': [13, 'Two easy windows, one hard answer', 'exactly k = at most k − at most (k − 1)', '➖', 'Exactly three beers = at most three, minus at most two.'],
  'last-seen': [10, 'Three positions worth remembering', 'min(last_min, last_max) − last_bad', '📌', 'Last seen: my spectacles, on my own nose.'],
  'two-queues': [11, 'The window, and its two lines of successors', 'the front rules, the back gives up', '👑', 'The heir is younger and stronger. The uncles went home.'],
  'negatives': [7, 'The prefix sums, and the starts still in line', 'a lower and later start beats an old high one', '🌊', 'The tide takes numbers away too. Hence the negatives.'],
  'feed-a-dp': [7, 'The scores, and the best of the last k', 'the window slides over answers, not over input', '🦘', 'The strange beast jumps k steps. No bestiary mentions it.'],
  'sorted-window': [8, 'The window, and its sorted twin', 'one in, one out, and it stays sorted', '⚖️', 'I keep my quills sorted. Everything else is lost.'],
  'two-windows': [13, 'This window, and the best one before it', 'write down the best so far, then look it up at left', '👯', 'Two naps a day, not overlapping. The rule allows it.'],
};
if (typeof module !== 'undefined') module.exports = { NOTES };
