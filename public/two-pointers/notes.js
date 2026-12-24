// Handwritten notes. id: [code line to underline (from 0), figure caption, line to remember, emoji, the scribe's aside]
const NOTES = {
  'fix-and-squeeze': [11, 'Two fixed numbers, and two that squeeze', 'the last two numbers cost only one loop', '🗜️', 'Squeezing is how we make both wine and pairs.'],
  'whole-batch': [7, 'One comparison, a whole batch of pairs', 'one works? everyone in between works too', '📚', 'Why count sheep one by one when the gate counts flocks?'],
  'heaviest-first': [5, 'The queue, from light to heavy', 'settle the most difficult one first', '🛶', 'I am always the heaviest. The boat remembers.'],
  'horse-race': [5, 'My horses against the king’s', 'can’t win? lose with your worst', '🏇', 'My slowest horse has a noble job: losing with style.'],
  'one-pardon': [12, 'The word, read from both ends', 'one mismatch, two ways out', '🩹', 'One mistake per page is forgiven. This is my ninth.'],
  'fill-from-back': [1, 'Two sorted lists, filled from the back', 'free space at the back? write from the back', '🧳', 'Pack the big things first. My sandals are still outside.'],
  'right-corner': [1, 'The grid, seen from its top right corner', 'every look kills a row or a column', '🪜', 'Start where left and down disagree. Like my two cats.'],
  'grow-outward': [6, 'The window, growing around k', 'step toward the larger neighbor', '🎈', 'I also grow from the middle. It is the bread.'],
  'read-backward': [3, 'Two strings, read from the back', 'from the back, you meet the eraser first', '⏪', 'If only quills had a backspace. I use a knife.'],
  'read-and-write': [3, 'The reader ahead, the writer behind', 'compare with what you kept, not what you read', '✍️', 'One monk reads aloud, one monk writes. We invented this.'],
  'chase': [4, 'Two pointers on one leash', 'gap too small: right runs. too big: left runs.', '🐕', 'The dog walks me. The difference stays the same.'],
  'two-calendars': [8, 'Two calendars, and where they overlap', 'drop the one that ends first', '📅', 'Free on Tuesday, but not when anyone else is.'],
  'subsequence': [5, 'The word, hiding in the long string', 'the first match is never a mistake', '🔤', 'I deleted some letters and now it reads like Latin.'],
  'skip-blanks': [10, 'The start, the target, and the blanks between', 'look for what never changes', '🙈', 'I skip the blank pages too. Best chapters in the book.'],
  'run-by-run': [11, 'Two words, one run at a time', 'compare runs, not letters', '🐛', 'Heeellooo, wrote the bored scribe.'],
  'glue': [11, 'A front, a back, and the block between', 'don’t pick the block, pick its two edges', '🧷', 'Tore out a page. If I glue it well, nobody will know.'],
  'many-pointers': [5, 'One list, three pointers into it', 'smallest offer wins, ties move together', '🐙', 'If I had eight arms, this book would be done by now.'],
  'tortoise': [7, 'The list, and its loop', 'from the head + from the meeting point = the entrance', '🐢', 'The hare was faster. The tortoise wrote the proof.'],
  'fold-in-half': [7, 'The list, folded at the middle', 'find the middle, reverse, compare', '🪭', 'Folded the parchment in half. Now both ends meet.'],
  'switch-tracks': [3, 'Two paths that join', 'A + B = B + A', '🛤️', 'I walked your road and you walked mine. We met at the inn.'],
};
if (typeof module !== 'undefined') module.exports = { NOTES };
